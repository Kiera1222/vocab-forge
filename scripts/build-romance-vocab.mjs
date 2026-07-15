/**
 * Build FR / ES / PT / IT vocabulary banks.
 *
 * French levels come from FLELex Beacco (DELF–DALF / CEFR textbook freqs).
 * ES / PT / IT levels are frequency-banded to the same size targets as German.
 * English glosses come from Facebook MUSE bilingual dictionaries.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SRC = "/tmp/vocab-src";

const TARGETS = { A1: 800, A2: 1000, B1: 1500, B2: 2000, C1: 2500, C2: 3000 };
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

const STOPWORDS = new Set([
  "a", "an", "the", "of", "to", "and", "or", "in", "on", "at", "for", "by",
  "with", "from", "as", "is", "be", "are", "was", "were", "this", "that",
  "it", "its", "he", "she", "they", "we", "you", "i", "me", "my", "our",
  "your", "his", "her", "their", "not", "no", "yes", "do", "does", "did",
  "have", "has", "had", "will", "would", "can", "could", "should", "may",
  "might", "must", "if", "than", "then", "so", "but", "about", "into",
  "over", "after", "before", "up", "down", "out", "off", "also", "just",
  "only", "very", "more", "most", "some", "any", "all", "each", "every",
  "le", "la", "les", "un", "une", "des", "du", "de", "et", "en", "au",
  "aux", "ce", "se", "ne", "pas", "qui", "que", "quoi", "dont", "où",
  "el", "los", "las", "una", "unos", "unas", "del", "al", "lo", "y",
  "o", "a", "os", "as", "um", "uma", "uns", "umas", "do", "da", "dos",
  "das", "em", "no", "na", "nos", "nas", "il", "lo", "gli", "i", "un",
  "uno", "una", "dei", "delle", "degli", "di", "che", "non", "per",
]);

function normalizePos(tag) {
  const t = (tag || "").toUpperCase();
  if (t.startsWith("NOM") || t.startsWith("NC") || t === "NOUN" || t.startsWith("N")) {
    return "noun";
  }
  if (t.startsWith("VER") || t.startsWith("V")) return "verb";
  if (t.startsWith("ADJ") || t.startsWith("A")) return "adjective";
  if (t.startsWith("ADV") || t === "R") return "adverb";
  return "other";
}

function cleanEnglish(text, { preferVerb = false } = {}) {
  if (!text) return "";
  let result = String(text)
    .split(/[,;|/]/)[0]
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .trim();
  if (result.length < 2 || result.length > 48) return "";
  if (/^[^A-Za-z]/.test(result)) return "";
  if (STOPWORDS.has(result.toLowerCase())) return "";
  if (preferVerb && !/^to\s+/i.test(result) && /^[A-Za-z]/.test(result)) {
    // Prefer infinitive glosses for verbs.
    const base = result.replace(/ing$/i, "").replace(/ed$/i, "");
    if (base.length >= 2) result = `to ${base.toLowerCase()}`;
  }
  return result;
}

function translate(muse, term, pos) {
  const key = term.toLowerCase();
  const raw = muse.get(key);
  if (!raw) return "";
  if (raw.toLowerCase() === key) return "";
  return cleanEnglish(raw, { preferVerb: pos === "verb" });
}

function loadMuse(pair) {
  const map = new Map();
  const lines = fs.readFileSync(path.join(SRC, `muse-${pair}.txt`), "utf8").split("\n");
  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    const [srcWord, ...rest] = parts;
    const eng = cleanEnglish(rest.join(" "));
    if (!srcWord || !eng) continue;
    const key = srcWord.toLowerCase();
    if (eng.toLowerCase() === key) continue;
    if (!map.has(key)) map.set(key, eng);
  }
  return map;
}

function loadFreq(lang) {
  return fs
    .readFileSync(path.join(SRC, `freq-${lang}.txt`), "utf8")
    .trim()
    .split("\n")
    .map((line, index) => {
      const [word, count] = line.split(/\s+/);
      return { word, rank: index + 1, count: Number(count) || 0 };
    })
    .filter((e) => e.word && /^[\p{L}][\p{L}'’-]*$/u.test(e.word));
}

function isUsefulLemma(word) {
  if (!word || word.length < 2 || word.length > 28) return false;
  if (/^\d+$/.test(word)) return false;
  if (STOPWORDS.has(word.toLowerCase())) return false;
  return true;
}

function loadFlelexBeacco() {
  const text = fs.readFileSync(path.join(SRC, "flelex.tsv"), "utf8");
  const lines = text.trim().split("\n").slice(1);
  const byKey = new Map();

  for (const line of lines) {
    const cols = line.split("\t");
    const word = cols[0]?.trim();
    const tag = cols[1]?.trim();
    const level = cols[9]?.trim();
    if (!LEVELS.includes(level)) continue;
    if (!isUsefulLemma(word)) continue;
    const pos = normalizePos(tag);
    const key = word.toLowerCase();
    const existing = byKey.get(key);
    if (!existing || existing.level > level) {
      // Prefer earlier CEFR levels when duplicates exist.
      byKey.set(key, { term: word, level, pos });
    }
  }
  return [...byKey.values()];
}

function assignFreqLevels(entries) {
  // Cumulative cuts matching German bank sizes.
  const cuts = [
    ["A1", 800],
    ["A2", 1800],
    ["B1", 3300],
    ["B2", 5300],
    ["C1", 7800],
    ["C2", 10800],
  ];
  return entries.map((entry, index) => {
    const rank = index + 1;
    let level = "C2";
    for (const [lv, max] of cuts) {
      if (rank <= max) {
        level = lv;
        break;
      }
    }
    return { ...entry, level };
  });
}

function pickForLevel(candidates, level, target, used, muse) {
  const picked = [];
  for (const cand of candidates) {
    if (picked.length >= target) break;
    if (cand.level !== level) continue;
    const key = cand.term.toLowerCase();
    if (used.has(key)) continue;
    const english = translate(muse, cand.term, cand.pos || "other");
    if (!english) continue;
    used.add(key);
    picked.push({
      term: cand.term,
      english,
      level,
      pos: cand.pos || "other",
    });
  }
  return picked;
}

function supplementFromFreq(freq, level, need, used, muse) {
  const picked = [];
  for (const entry of freq) {
    if (picked.length >= need) break;
    const key = entry.word.toLowerCase();
    if (used.has(key)) continue;
    if (!isUsefulLemma(entry.word)) continue;
    const english = translate(muse, entry.word, "other");
    if (!english) continue;
    used.add(key);
    picked.push({
      term: entry.word,
      english,
      level,
      pos: "other",
    });
  }
  return picked;
}

function buildFrench() {
  const muse = loadMuse("fr-en");
  const flelex = loadFlelexBeacco();
  const freq = loadFreq("fr");
  const used = new Set();
  const byLevel = {};

  for (const level of LEVELS) {
    const primary = pickForLevel(flelex, level, TARGETS[level], used, muse);
    const needed = TARGETS[level] - primary.length;
    const extra =
      needed > 0 ? supplementFromFreq(freq, level, needed, used, muse) : [];
    byLevel[level] = [...primary, ...extra];
    console.log(
      `FR ${level}: ${primary.length} FLELex + ${extra.length} freq = ${byLevel[level].length}`
    );
  }
  return byLevel;
}

function buildFrequencyLanguage(lang, musePair) {
  const muse = loadMuse(musePair);
  const freq = loadFreq(lang)
    .filter((e) => {
      if (!isUsefulLemma(e.word)) return false;
      return Boolean(translate(muse, e.word, "other"));
    })
    .slice(0, 25000);
  const leveled = assignFreqLevels(freq);
  const used = new Set();
  const byLevel = {};

  for (const level of LEVELS) {
    byLevel[level] = pickForLevel(
      leveled.map((e) => ({ term: e.word, level: e.level, pos: "other" })),
      level,
      TARGETS[level],
      used,
      muse
    );
    // If a band fell short, pull from remaining frequency list.
    if (byLevel[level].length < TARGETS[level]) {
      const extra = supplementFromFreq(
        freq,
        level,
        TARGETS[level] - byLevel[level].length,
        used,
        muse
      );
      byLevel[level].push(...extra);
    }
    console.log(`${lang.toUpperCase()} ${level}: ${byLevel[level].length}`);
  }
  return byLevel;
}

function flatten(byLevel, lang) {
  const vocab = [];
  let id = 0;
  for (const level of LEVELS) {
    for (const entry of byLevel[level]) {
      vocab.push({
        id: `${lang}-${id++}`,
        term: entry.term,
        english: entry.english,
        level: entry.level,
        pos: entry.pos,
      });
    }
  }
  return vocab;
}

function writeLang(lang, byLevel) {
  const vocab = flatten(byLevel, lang);
  const out = path.join(ROOT, "src/data", lang, "vocabulary.json");
  fs.writeFileSync(out, JSON.stringify(vocab));
  const counts = {};
  for (const w of vocab) counts[w.level] = (counts[w.level] || 0) + 1;
  console.log(`Wrote ${vocab.length} → ${out}`, counts);
  console.log(
    "Samples:",
    vocab.slice(0, 5).map((w) => `${w.term} → ${w.english}`)
  );
}

function main() {
  writeLang("fr", buildFrench());
  writeLang("es", buildFrequencyLanguage("es", "es-en"));
  writeLang("pt", buildFrequencyLanguage("pt", "pt-en"));
  writeLang("it", buildFrequencyLanguage("it", "it-en"));
}

main();
