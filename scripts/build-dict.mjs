import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as OpenCC from "opencc-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.join(__dirname, ".data-cache");
const HANDEDICT = "/tmp/handedict.u8";
const ZHFREQ = "/tmp/zhfreq.txt";
const DEWIKT = path.join(CACHE_DIR, "dewikt-de-zh.json");
const OUT = path.join(CACHE_DIR, "de-zh-master.json");

const toTraditional = OpenCC.Converter({ from: "cn", to: "tw" });

const hasCJK = (s) => /[\u4e00-\u9fff\u3400-\u4dbf]/.test(s);

// Rank map: traditional Chinese word → frequency rank (lower = more common).
function loadFrequencyRanks() {
  const ranks = new Map();
  const lines = fs.readFileSync(ZHFREQ, "utf8").split("\n");
  let rank = 0;
  for (const line of lines) {
    const [word] = line.split(" ");
    if (!word) continue;
    rank += 1;
    const trad = toTraditional(word);
    if (!ranks.has(trad)) ranks.set(trad, rank);
  }
  return ranks;
}

const FREQ = loadFrequencyRanks();
const NO_FREQ = 999999;

function freqRank(word) {
  return FREQ.get(word) ?? NO_FREQ;
}

const POS_TAG = {
  S: "noun",
  V: "verb",
  Adj: "adjective",
  Adv: "adverb",
};

function stripParens(text) {
  return text.replace(/[（(][^）)]*[）)]/g, "").trim();
}

function detectPosFromAnnotations(def) {
  const tags = [...def.matchAll(/\(([^)]*)\)/g)].flatMap((m) =>
    m[1].split(/[,，]/).map((s) => s.trim())
  );
  for (const tag of tags) {
    if (POS_TAG[tag]) return POS_TAG[tag];
  }
  return null;
}

function isBadGerman(word) {
  if (!word) return true;
  if (word.length < 2 || word.length > 24) return true;
  if (/[0-9]/.test(word)) return true;
  if (!/^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß\- ]*$/.test(word)) return true;
  return false;
}

// Prefer 2-char common Chinese words; heavily penalize single-char
// (usually a partial/archaic match) and overly long phrases.
function chineseLenPenalty(len) {
  if (len === 2) return 0;
  if (len === 3) return 200;
  if (len === 4) return 500;
  if (len === 1) return 6000;
  return 900 + (len - 4) * 300;
}

function buildHanDeDict() {
  const lines = fs.readFileSync(HANDEDICT, "utf8").split("\n");
  const map = new Map();

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r$/, "");
    if (!line || line.startsWith("#") || line.startsWith("\ufeff#")) continue;
    const match = line.match(/^(\S+)\s+(\S+)\s+\[[^\]]*\]\s+\/(.+)\/\s*$/);
    if (!match) continue;

    let traditional = match[1].replace(/^\ufeff/, "");
    if (!hasCJK(traditional) || traditional.length > 8) continue;
    if (/[A-Za-z0-9]/.test(traditional)) continue;
    traditional = toTraditional(traditional);

    const defsRaw = match[3].split("/");
    // Enumerate German glosses in order across all senses. A German word that
    // is the *first* gloss of a Chinese entry is that entry's primary meaning,
    // which makes it the most reliable reverse translation.
    let glossIndex = -1;
    for (const rawDef of defsRaw) {
      if (!rawDef.trim()) continue;
      if (rawDef.includes("Eig")) continue;
      const pos = detectPosFromAnnotations(rawDef);
      const cleaned = stripParens(rawDef);

      for (const part of cleaned.split(/[,，]/)) {
        const german = part.trim();
        if (isBadGerman(german)) continue;
        glossIndex += 1;
        if (german.split(" ").length > 2) continue;

        const key = german.toLowerCase();
        const multiWordPenalty = german.includes(" ") ? 3000 : 0;
        const score =
          glossIndex * 1000 +
          chineseLenPenalty(traditional.length) +
          freqRank(traditional) * 0.05 +
          multiWordPenalty;
        const existing = map.get(key);
        if (!existing || score < existing.score) {
          map.set(key, {
            german,
            chinese: traditional,
            pos: pos ?? "other",
            score,
          });
        }
      }
    }
  }
  return map;
}

function cleanDewiktChinese(value) {
  const parts = value.split(/[；;/]/).map((s) => toTraditional(s.trim()));
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    if (!p || !hasCJK(p) || seen.has(p)) continue;
    seen.add(p);
    out.push(p);
  }
  return out[0] ?? null;
}

function main() {
  console.log("Loading German Wiktionary de→zh...");
  const dewikt = JSON.parse(fs.readFileSync(DEWIKT, "utf8"));
  console.log(`  ${Object.keys(dewikt).length} entries`);

  console.log("Building HanDeDict reverse index...");
  const handedict = buildHanDeDict();
  console.log(`  ${handedict.size} entries`);

  const master = {};

  for (const [key, entry] of handedict) {
    master[key] = {
      german: entry.german,
      chinese: entry.chinese,
      pos: entry.pos,
      article: undefined,
    };
  }

  // German Wiktionary is direct de→zh: highest trust, overrides HanDeDict.
  for (const [key, entry] of Object.entries(dewikt)) {
    const chinese = cleanDewiktChinese(entry.chinese);
    if (!chinese) continue;
    master[key] = {
      german: entry.german,
      chinese,
      pos: entry.pos,
      article: entry.article ?? master[key]?.article,
    };
  }

  fs.writeFileSync(OUT, JSON.stringify(master));
  console.log(`Wrote ${Object.keys(master).length} merged entries to ${OUT}`);
}

main();
