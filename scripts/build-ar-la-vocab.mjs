/**
 * Build Arabic (ALPT A1–C2) and Latin (LatinCert A1–C2) vocabulary banks.
 *
 * AR primary: Arabic CEFR classified lemma list (ALPT-aligned CEFR).
 * AR fill: FrequencyWords + Facebook MUSE (CIMA / Hamza style coverage).
 *
 * LA primary: exam / course lists (GCSE, CLC, AS, literature ≈ LatinCert bands).
 * LA fill: Whitaker's WORDS (Latinum-scale dictionary), by frequency code.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SRC = "/tmp/vocab-src";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const TARGETS = { A1: 800, A2: 1000, B1: 1500, B2: 2000, C1: 2500, C2: 3000 };

const STOPWORDS = new Set([
  "a", "an", "the", "of", "to", "and", "or", "in", "on", "at", "for", "by",
  "with", "from", "as", "is", "be", "are", "was", "were", "this", "that",
  "it", "its", "he", "she", "they", "we", "you", "i", "me", "my", "our",
  "your", "his", "her", "their", "not", "no", "yes", "do", "does", "did",
  "have", "has", "had", "will", "would", "can", "could", "should", "may",
  "might", "must", "if", "than", "then", "so", "but", "about", "into",
]);

function cleanEnglish(text) {
  if (!text) return "";
  let result = String(text)
    .split(/[,;|/]/)[0]
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/^to\s+/i, "to ")
    .trim()
    .replace(/\s+/g, " ");
  if (result.length < 2 || result.length > 70) return "";
  if (/^[^A-Za-z]/.test(result)) return "";
  if (STOPWORDS.has(result.toLowerCase())) return "";
  return result;
}

function stripArabicMarks(text) {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/ٱ/g, "ا")
    .replace(/[^\u0621-\u063A\u0641-\u064A\u0660-\u0669a-zA-Z]/g, "");
}

function normalizePos(tag) {
  const t = String(tag || "").toLowerCase();
  if (t.includes("noun") || t === "n") return "noun";
  if (t.includes("verb") || t === "v") return "verb";
  if (t.includes("adj")) return "adjective";
  if (t.includes("adv")) return "adverb";
  if (t.includes("prep")) return "other";
  return "other";
}

function loadMuse(pair) {
  const map = new Map();
  const file = path.join(SRC, `muse-${pair}.txt`);
  if (!fs.existsSync(file)) return map;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    const [srcWord, ...rest] = parts;
    const eng = cleanEnglish(rest.join(" "));
    if (!srcWord || !eng) continue;
    if (!map.has(srcWord)) map.set(srcWord, eng);
    const stripped = stripArabicMarks(srcWord);
    if (stripped && !map.has(stripped)) map.set(stripped, eng);
  }
  return map;
}

function translateArabic(muse, row) {
  const candidates = [
    row.word,
    row.diac,
    stripArabicMarks(row.word),
    stripArabicMarks(row.diac),
    stripArabicMarks(String(row.stem || "").replace(/_/g, "")),
    String(row.lemma || "").split("_")[0],
  ];
  for (const key of candidates) {
    if (!key) continue;
    const hit = muse.get(key) || muse.get(stripArabicMarks(key));
    if (hit) return hit;
  }
  return "";
}

function buildArabic() {
  const muse = loadMuse("ar-en");
  const cefrPath = path.join(SRC, "arabic-cefr.json");
  if (!fs.existsSync(cefrPath)) {
    throw new Error("Missing /tmp/vocab-src/arabic-cefr.json");
  }
  const rows = JSON.parse(fs.readFileSync(cefrPath, "utf8"));

  /** @type {Record<string, Array<{ term: string, english: string, pos: string }>>} */
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, []]));
  const used = new Set();

  for (const row of rows) {
    let level = row.level === "A0" ? "A1" : row.level;
    if (!LEVELS.includes(level)) continue;
    const term = String(row.word || "").trim();
    if (!term || used.has(term)) continue;
    const english = translateArabic(muse, row);
    if (!english) continue;
    used.add(term);
    byLevel[level].push({
      term,
      english,
      pos: normalizePos(row.pos),
    });
  }

  for (const level of LEVELS) {
    console.log(`AR ${level} CEFR/ALPT seeds: ${byLevel[level].length}`);
  }

  // Frequency fill (CIMA / Hamza style coverage).
  const freqPath = path.join(SRC, "freq-ar.txt");
  const fillers = [];
  if (fs.existsSync(freqPath)) {
    for (const line of fs.readFileSync(freqPath, "utf8").trim().split("\n")) {
      const [word] = line.split(/\s+/);
      if (!word || used.has(word)) continue;
      if (!/[\u0600-\u06FF]/.test(word) || word.length < 2 || word.length > 28) {
        continue;
      }
      const english =
        muse.get(word) || muse.get(stripArabicMarks(word)) || "";
      const cleaned = cleanEnglish(english);
      if (!cleaned) continue;
      fillers.push({ term: word, english: cleaned, pos: "other" });
    }
  }
  console.log(`AR frequency fillers available: ${fillers.length}`);

  let cursor = 0;
  for (const level of LEVELS) {
    const target = TARGETS[level];
    let added = 0;
    while (byLevel[level].length < target && cursor < fillers.length) {
      const item = fillers[cursor++];
      if (used.has(item.term)) continue;
      used.add(item.term);
      byLevel[level].push(item);
      added++;
    }
    console.log(
      `AR ${level}: ${byLevel[level].length} (filled +${added}, target ${target})`
    );
  }

  return flatten(byLevel, "ar");
}

function simplifyLatinHeadword(raw) {
  let term = String(raw || "")
    .split(/[,;(]/)[0]
    .replace(/\s*\+.*$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  term = term.replace(/[^a-zāēīōūȳăĕĭŏŭæœ\-\s]/gi, "").trim();
  // Drop macrons for stable unique keys / simpler quiz display.
  term = term
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe");
  if (term.includes(" ")) term = term.split(/\s+/)[0];
  return term;
}

function loadLatinExamSeeds() {
  const files = [
    { name: "latin-cambridge-latin-course.json", band: "A1" },
    { name: "latin-gcse-ocr.json", band: "A2" },
    { name: "latin-gcse-eduqas.json", band: "A2" },
    { name: "latin-alevel-ocr.json", band: "B1" },
    { name: "latin-literature.json", band: "B2" },
  ];
  /** @type {Map<string, { term: string, english: string, level: string }>} */
  const map = new Map();

  for (const file of files) {
    const p = path.join(SRC, file.name);
    if (!fs.existsSync(p)) continue;
    const data = JSON.parse(fs.readFileSync(p, "utf8"));
    const arr = Array.isArray(data) ? data : Object.values(data);
    for (const entry of arr) {
      const term = simplifyLatinHeadword(entry.word || entry.latin || "");
      const english = cleanEnglish(
        entry.translation || entry.english || entry.definition || ""
      );
      if (!term || term.length < 2 || !english) continue;
      if (/^(the|a|an)$/.test(term)) continue;
      if (!map.has(term)) {
        map.set(term, { term, english, level: file.band });
      }
    }
  }

  // Wheelock chapter progression ≈ A1→B2/C1
  const wheelock = path.join(SRC, "wheelock.csv");
  if (fs.existsSync(wheelock)) {
    const lines = fs.readFileSync(wheelock, "utf8").trim().split(/\r?\n/).slice(1);
    for (const line of lines) {
      // naive CSV: "Latin Word","First Element","Definition","Chapter"
      const m = line.match(/^"([^"]*)","([^"]*)","([^"]*)",(\d+)/);
      if (!m) continue;
      const term = simplifyLatinHeadword(m[2] || m[1]);
      const english = cleanEnglish(m[3]);
      const chapter = Number(m[4]) || 40;
      if (!term || !english) continue;
      let level = "C1";
      if (chapter <= 10) level = "A1";
      else if (chapter <= 20) level = "A2";
      else if (chapter <= 30) level = "B1";
      else if (chapter <= 35) level = "B2";
      else level = "C1";
      if (!map.has(term)) map.set(term, { term, english, level });
    }
  }

  return map;
}

function loadWhitakerFillers(used) {
  const file = path.join(SRC, "dictline.gen");
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean);
  /** @type {Map<string, { term: string, english: string, score: number }>} */
  const map = new Map();

  for (const line of lines) {
    const stem = line.slice(0, 76).trim().split(/\s+/)[0]?.toLowerCase();
    if (!stem || !/^[a-z]{2,20}$/.test(stem) || used.has(stem)) continue;
    const rest = line.slice(76);
    const m = rest.match(/\b([A-Z]) ([A-Z]) ([A-Z]) ([A-Z]) ([A-Z]) (.+)$/);
    if (!m) continue;
    const freq = m[4];
    let meaning = cleanEnglish(m[6].replace(/^\|/, ""));
    if (!meaning) continue;
    const score = "ABCDEF".indexOf(freq);
    const s = score < 0 ? 9 : score;
    const prev = map.get(stem);
    if (!prev || s < prev.score) {
      map.set(stem, { term: stem, english: meaning, score: s });
    }
  }

  return [...map.values()].sort((a, b) => a.score - b.score || a.term.localeCompare(b.term));
}

function buildLatin() {
  const seeds = loadLatinExamSeeds();
  /** @type {Record<string, Array<{ term: string, english: string, pos: string }>>} */
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, []]));
  const used = new Set();

  for (const entry of seeds.values()) {
    if (used.has(entry.term)) continue;
    used.add(entry.term);
    byLevel[entry.level].push({
      term: entry.term,
      english: entry.english,
      pos: "other",
    });
  }

  for (const level of LEVELS) {
    console.log(`LA ${level} exam/course seeds: ${byLevel[level].length}`);
  }

  const fillers = loadWhitakerFillers(used);
  console.log(`LA Whitaker (Latinum) fillers: ${fillers.length}`);

  // Map Whitaker frequency bands into LatinCert/CEFR targets.
  const freqToLevel = [
    ["A1", 0], // A
    ["A2", 1], // B
    ["B1", 2], // C
    ["B2", 3], // D
    ["C1", 4], // E
    ["C2", 5], // F+
  ];

  const pools = Object.fromEntries(LEVELS.map((l) => [l, []]));
  for (const item of fillers) {
    let level = "C2";
    for (const [lv, maxScore] of freqToLevel) {
      if (item.score <= maxScore) {
        level = lv;
        break;
      }
    }
    pools[level].push(item);
  }

  for (const level of LEVELS) {
    const target = TARGETS[level];
    let added = 0;
    for (const item of pools[level]) {
      if (byLevel[level].length >= target) break;
      if (used.has(item.term)) continue;
      used.add(item.term);
      byLevel[level].push({
        term: item.term,
        english: item.english,
        pos: "other",
      });
      added++;
    }
    // Spill unused higher-frequency leftovers into any shortfall.
    if (byLevel[level].length < target) {
      for (const item of fillers) {
        if (byLevel[level].length >= target) break;
        if (used.has(item.term)) continue;
        used.add(item.term);
        byLevel[level].push({
          term: item.term,
          english: item.english,
          pos: "other",
        });
        added++;
      }
    }
    console.log(
      `LA ${level}: ${byLevel[level].length} (filled +${added}, target ${target})`
    );
  }

  return flatten(byLevel, "la");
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
        level,
        pos: entry.pos || "other",
      });
    }
  }
  return vocab;
}

function writeLang(lang, vocab) {
  const dir = path.join(ROOT, "src/data", lang);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, "vocabulary.json");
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
  const only = process.argv[2];
  if (!only || only === "ar") writeLang("ar", buildArabic());
  if (!only || only === "la") writeLang("la", buildLatin());
}

main();
