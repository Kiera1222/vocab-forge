import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { MANUAL_OVERRIDES } from "./manual-overrides.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const CACHE_DIR = path.join(__dirname, ".data-cache");
const ARTICLE_FILE = path.join(CACHE_DIR, "dewikt-articles.json");
const OUT_FILE = path.join(ROOT, "src/data/vocabulary.json");

const TARGETS = { A1: 800, A2: 1000, B1: 1500, B2: 2000, C1: 2500, C2: 3000 };
const LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];

function normalizePos(pos) {
  if (pos === "noun" || pos === "verb" || pos === "adjective" || pos === "adverb") {
    return pos;
  }
  return "other";
}

function loadCache(file) {
  const full = path.join(CACHE_DIR, file);
  if (!fs.existsSync(full)) return [];
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function cleanEnglish(text) {
  if (!text) return "";
  let result = text
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .split(/[,;]/)[0]
    .replace(/^(to\s+)?(a|an|the)\s+/i, (m) => (m.toLowerCase().startsWith("to ") ? "to " : ""))
    .trim();

  // Drop noisy dictionary leftovers.
  if (
    /^(or |and |also |see |first-|third-|singular|plural|nominative|genitive|inflection|form of)/i.test(
      result
    )
  ) {
    return "";
  }
  if (result.length < 2 || result.length > 48) return "";
  if (/^[\[\.\.\.]/.test(result)) return "";

  return result;
}

function isUsefulEnglish(text) {
  const cleaned = cleanEnglish(text);
  if (!cleaned) return false;
  // Avoid pure grammar notes and non-English leftovers.
  if (/[\u4e00-\u9fff]/.test(cleaned)) return false;
  return true;
}

function buildEnglishMap() {
  const map = new Map();
  const files = [
    "community-A1.json",
    "community-A2.json",
    "community-B1.json",
    "community-B2.json",
    "community-C1.json",
    "nordsword.json",
  ];

  for (const file of files) {
    for (const entry of loadCache(file)) {
      if (!entry.german || !isUsefulEnglish(entry.english)) continue;
      const key = entry.german.toLowerCase();
      if (map.has(key)) continue;
      map.set(key, {
        german: entry.german,
        english: cleanEnglish(entry.english),
        pos: normalizePos(entry.pos),
        article: entry.article,
        frequencyRank: entry.frequencyRank ?? Number.MAX_SAFE_INTEGER,
      });
    }
  }
  return map;
}

function loadLevelCandidates() {
  const levelFiles = {
    A1: "community-A1.json",
    A2: "community-A2.json",
    B1: "community-B1.json",
    B2: "community-B2.json",
    C1: "community-C1.json",
  };

  const byLevel = {};
  for (const level of ["A1", "A2", "B1", "B2", "C1"]) {
    byLevel[level] = loadCache(levelFiles[level]).map((e) => ({
      german: e.german,
      english: e.english,
      pos: e.pos,
      article: e.article,
      frequencyRank: e.frequencyRank ?? Number.MAX_SAFE_INTEGER,
    }));
  }

  byLevel.C2 = loadCache("nordsword.json")
    .map((e) => ({
      german: e.german,
      english: e.english,
      pos: e.pos,
      article: e.article,
      frequencyRank: e.frequencyRank ?? Number.MAX_SAFE_INTEGER,
    }))
    .sort((a, b) => a.frequencyRank - b.frequencyRank);

  return byLevel;
}

function applyOverride(word) {
  const override = MANUAL_OVERRIDES[word.german.toLowerCase()];
  if (!override) return word;
  return {
    ...word,
    english: override.english,
    pos: override.pos ?? word.pos,
    ...(override.article ? { article: override.article } : {}),
  };
}

function main() {
  const englishMap = buildEnglishMap();
  const articleMap = fs.existsSync(ARTICLE_FILE)
    ? JSON.parse(fs.readFileSync(ARTICLE_FILE, "utf8"))
    : {};
  const candidates = loadLevelCandidates();

  const supplementPool = loadCache("nordsword.json")
    .map((e) => ({
      german: e.german,
      english: e.english,
      pos: e.pos,
      article: e.article,
      frequencyRank: e.frequencyRank ?? 9e15,
    }))
    .sort((a, b) => a.frequencyRank - b.frequencyRank);

  const usedGerman = new Set();
  const vocabulary = [];
  let idCounter = 0;

  const makeEntry = (cand) => {
    const key = cand.german.toLowerCase();
    const mapped = englishMap.get(key);
    const english = cleanEnglish(cand.english) || mapped?.english;
    if (!english || !isUsefulEnglish(english)) return null;

    const pos = normalizePos(cand.pos || mapped?.pos);
    const article =
      pos === "noun"
        ? articleMap[key] ?? cand.article ?? mapped?.article ?? undefined
        : undefined;

    return {
      german: mapped?.german || cand.german,
      english,
      pos,
      article,
    };
  };

  const stats = {};

  for (const level of LEVEL_ORDER) {
    const target = TARGETS[level];
    const picked = [];

    const tryAdd = (cand) => {
      const key = cand.german.toLowerCase();
      if (usedGerman.has(key)) return;
      const entry = makeEntry(cand);
      if (!entry) return;
      usedGerman.add(key);
      picked.push(entry);
    };

    for (const cand of candidates[level] ?? []) {
      if (picked.length >= target) break;
      tryAdd(cand);
    }

    for (const cand of supplementPool) {
      if (picked.length >= target) break;
      tryAdd(cand);
    }

    for (const entry of picked) {
      const withOverride = applyOverride(entry);
      vocabulary.push({
        id: `word-${idCounter++}`,
        german: withOverride.german,
        english: withOverride.english,
        level,
        pos: withOverride.pos,
        ...(withOverride.article ? { article: withOverride.article } : {}),
      });
    }
    stats[level] = picked.length;
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(vocabulary));
  console.log("Counts by level:", stats);
  console.log(`Total: ${vocabulary.length}`);

  const nounWithArticle = vocabulary.filter((w) => w.pos === "noun" && w.article).length;
  const nouns = vocabulary.filter((w) => w.pos === "noun").length;
  console.log(`Nouns with article: ${nounWithArticle}/${nouns}`);
  console.log(
    "Samples:",
    vocabulary.slice(0, 8).map((w) => `${w.article ? w.article + " " : ""}${w.german} → ${w.english}`)
  );
}

main();
