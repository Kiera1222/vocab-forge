/**
 * Build Japanese (JLPT N5–N1) and Korean (TOPIK 1–6) vocabulary banks.
 *
 * JA primary: OpenJLPT + Waller JLPT classifications (tanos / jkindrix).
 * JA fill: JMdict English glosses, ordered by subtitle frequency, to meet
 *          targets N5≥1000, N4≥1800, N3≥4000, N2≥7000, N1≥12000.
 * KO: FrequencyWords + Facebook MUSE, frequency-banded into TOPIK 1–6.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SRC = "/tmp/vocab-src";

const JLPT_LEVELS = ["N5", "N4", "N3", "N2", "N1"];
const JA_TARGETS = { N5: 1000, N4: 1800, N3: 4000, N2: 7000, N1: 12000 };
const TOPIK_LEVELS = ["1", "2", "3", "4", "5", "6"];

const STOPWORDS = new Set([
  "a", "an", "the", "of", "to", "and", "or", "in", "on", "at", "for", "by",
  "with", "from", "as", "is", "be", "are", "was", "were", "this", "that",
  "it", "its", "he", "she", "they", "we", "you", "i", "me", "my", "our",
  "your", "his", "her", "their", "not", "no", "yes", "do", "does", "did",
  "have", "has", "had", "will", "would", "can", "could", "should", "may",
  "might", "must", "if", "than", "then", "so", "but", "about", "into",
  "over", "after", "before", "up", "down", "out", "off", "also", "just",
  "only", "very", "more", "most", "some", "any", "all", "each", "every",
]);

const JA_PUNCT = /^[\u3000-\u303F\uFF00-\uFFEF、。・「」『』（）！？ー…]+$/;

function cleanEnglish(text) {
  if (!text) return "";
  let result = String(text)
    .split(/[,;|/]/)[0]
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/^to\s+/i, "to ")
    .trim();
  if (result.length < 2 || result.length > 60) return "";
  if (/^[^A-Za-z]/.test(result)) return "";
  if (STOPWORDS.has(result.toLowerCase())) return "";
  return result;
}

function isUsefulJapanese(term) {
  if (!term || term.length < 1 || term.length > 30) return false;
  if (JA_PUNCT.test(term)) return false;
  if (/^[\d\s.]+$/.test(term)) return false;
  // Require at least one Japanese kana/kanji character.
  if (!/[\u3040-\u30FF\u4E00-\u9FFF\u3400-\u4DBF]/.test(term)) return false;
  return true;
}

function loadMuse(pair) {
  const map = new Map();
  const lines = fs
    .readFileSync(path.join(SRC, `muse-${pair}.txt`), "utf8")
    .split("\n");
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

function loadJmdictGlosses() {
  const candidates = [
    path.join(SRC, "jmdict-eng", "jmdict-eng-3.6.2.json"),
    path.join(SRC, "jmdict-eng.json"),
  ];
  const file = candidates.find((p) => fs.existsSync(p));
  if (!file) {
    throw new Error(
      "Missing JMdict. Download jmdict-eng JSON into /tmp/vocab-src/jmdict-eng/"
    );
  }
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  /** @type {Map<string, { english: string, reading: string, common: boolean }>} */
  const map = new Map();

  const add = (term, reading, english, common) => {
    if (!isUsefulJapanese(term)) return;
    const eng = cleanEnglish(english);
    if (!eng) return;
    const prev = map.get(term);
    if (!prev || (common && !prev.common)) {
      map.set(term, {
        english: eng,
        reading: reading && reading !== term ? reading : "",
        common: Boolean(common),
      });
    }
  };

  for (const word of data.words || []) {
    const gloss =
      (word.sense?.[0]?.gloss || []).find((g) => g.lang === "eng" || !g.lang)
        ?.text || "";
    if (!gloss) continue;
    const kanji = word.kanji || [];
    const kana = word.kana || [];
    const reading =
      kana.find((k) => k.common)?.text || kana[0]?.text || "";
    const common =
      kanji.some((k) => k.common) || kana.some((k) => k.common);

    for (const k of kanji) {
      add(k.text, reading, gloss, k.common || common);
    }
    for (const k of kana) {
      add(k.text, k.text, gloss, k.common || common);
    }
  }
  return map;
}

function loadJapaneseFrequency() {
  const file = path.join(SRC, "freq-ja.txt");
  if (!fs.existsSync(file)) {
    throw new Error("Missing /tmp/vocab-src/freq-ja.txt");
  }
  return fs
    .readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .map((line, index) => {
      const [word] = line.split(/\s+/);
      return { word, rank: index + 1 };
    })
    .filter((e) => isUsefulJapanese(e.word));
}

function loadOfficialJlptSeeds(jmdict) {
  /** @type {Map<string, { term: string, english: string, reading: string, level: string, source: string }>} */
  const byTerm = new Map();

  const upsert = (term, level, english, reading, source) => {
    if (!JLPT_LEVELS.includes(level)) return;
    if (!isUsefulJapanese(term)) return;
    const eng = cleanEnglish(english) || jmdict.get(term)?.english || "";
    if (!eng) return;
    const key = term;
    const prev = byTerm.get(key);
    // Prefer easier (lower) official level if a word appears twice.
    const order = Object.fromEntries(JLPT_LEVELS.map((l, i) => [l, i]));
    if (prev && order[prev.level] <= order[level]) return;
    const read =
      (reading && reading !== term ? reading : "") ||
      jmdict.get(term)?.reading ||
      "";
    byTerm.set(key, {
      term,
      english: eng,
      reading: read,
      level,
      source,
    });
  };

  // Waller / tanos classifications (via jkindrix)
  const clsPath = path.join(SRC, "jlpt-classifications.json");
  if (fs.existsSync(clsPath)) {
    const cls = JSON.parse(fs.readFileSync(clsPath, "utf8"));
    for (const entry of cls.classifications || []) {
      if (entry.kind !== "vocab") continue;
      upsert(
        String(entry.text || "").trim(),
        entry.level,
        entry.meaning_en || "",
        String(entry.reading || "").trim(),
        "jlpt-classifications"
      );
    }
  }

  // OpenJLPT per-level JSON
  for (const level of JLPT_LEVELS) {
    const file = path.join(SRC, `jlpt-${level.toLowerCase()}.json`);
    if (!fs.existsSync(file)) continue;
    const entries = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const entry of entries) {
      upsert(
        String(entry.word || "").trim(),
        level,
        (entry.meanings || [])[0] || "",
        String(entry.reading || "").trim(),
        "openjlpt"
      );
    }
  }

  return byTerm;
}

function buildJapanese() {
  const jmdict = loadJmdictGlosses();
  const freq = loadJapaneseFrequency();
  console.log(`JMdict lemmas: ${jmdict.size}, freq lemmas: ${freq.length}`);

  const official = loadOfficialJlptSeeds(jmdict);
  console.log(`Official JLPT seeds: ${official.size}`);

  /** @type {Record<string, Array<{ term: string, english: string, reading?: string }>>} */
  const byLevel = Object.fromEntries(JLPT_LEVELS.map((l) => [l, []]));
  const used = new Set();

  for (const entry of official.values()) {
    used.add(entry.term);
    byLevel[entry.level].push({
      term: entry.term,
      english: entry.english,
      ...(entry.reading ? { reading: entry.reading } : {}),
    });
  }

  for (const level of JLPT_LEVELS) {
    console.log(`JA ${level} official: ${byLevel[level].length}`);
  }

  // Frequency-ordered filler pool with JMdict glosses.
  const fillers = [];
  const fillerSeen = new Set();
  for (const { word, rank } of freq) {
    if (used.has(word) || fillerSeen.has(word)) continue;
    const gloss = jmdict.get(word);
    if (!gloss) continue;
    fillerSeen.add(word);
    fillers.push({
      term: word,
      english: gloss.english,
      reading: gloss.reading,
      rank,
      common: gloss.common,
    });
  }

  // Remaining common JMdict lemmas (then non-common) after frequency list.
  const rest = [...jmdict.entries()]
    .filter(([term]) => !used.has(term) && !fillerSeen.has(term))
    .map(([term, gloss]) => ({
      term,
      english: gloss.english,
      reading: gloss.reading,
      rank: gloss.common ? 200000 : 500000,
      common: gloss.common,
    }))
    .sort((a, b) => {
      if (a.common !== b.common) return a.common ? -1 : 1;
      return a.term.length - b.term.length;
    });

  const pool = [...fillers, ...rest];
  let cursor = 0;

  for (const level of JLPT_LEVELS) {
    const target = JA_TARGETS[level];
    let added = 0;
    while (byLevel[level].length < target && cursor < pool.length) {
      const item = pool[cursor++];
      if (used.has(item.term)) continue;
      used.add(item.term);
      byLevel[level].push({
        term: item.term,
        english: item.english,
        ...(item.reading ? { reading: item.reading } : {}),
      });
      added++;
    }
    console.log(
      `JA ${level}: ${byLevel[level].length} (filled +${added}, target ${target})`
    );
    if (byLevel[level].length < target) {
      throw new Error(
        `Unable to fill ${level}: got ${byLevel[level].length}, need ${target}`
      );
    }
  }

  const vocab = [];
  let id = 0;
  for (const level of JLPT_LEVELS) {
    for (const entry of byLevel[level]) {
      vocab.push({
        id: `ja-${id++}`,
        term: entry.term,
        english: entry.english,
        level,
        pos: "other",
        ...(entry.reading ? { reading: entry.reading } : {}),
      });
    }
  }
  return vocab;
}

function buildKorean() {
  const muse = loadMuse("ko-en");
  const freq = fs
    .readFileSync(path.join(SRC, "freq-ko.txt"), "utf8")
    .trim()
    .split("\n")
    .map((line, index) => {
      const [word] = line.split(/\s+/);
      return { word, rank: index + 1 };
    })
    .filter((e) => e.word && /^[\uAC00-\uD7A3]{2,}$/.test(e.word));

  const candidates = [];
  const used = new Set();
  for (const entry of freq) {
    const key = entry.word.toLowerCase();
    if (used.has(key)) continue;
    const english = muse.get(key);
    if (!english) continue;
    const cleaned = cleanEnglish(english);
    if (!cleaned) continue;
    used.add(key);
    candidates.push({ term: entry.word, english: cleaned, rank: entry.rank });
  }

  let extraRank = 100000;
  for (const [key, eng] of muse.entries()) {
    if (used.has(key)) continue;
    if (!/^[\uAC00-\uD7A3]{2,}$/.test(key)) continue;
    const cleaned = cleanEnglish(eng);
    if (!cleaned) continue;
    used.add(key);
    candidates.push({ term: key, english: cleaned, rank: extraRank++ });
  }

  const targets = { 1: 800, 2: 1000, 3: 1200, 4: 1400, 5: 1600, 6: 1800 };
  const vocab = [];
  let id = 0;
  let cursor = 0;
  for (const level of TOPIK_LEVELS) {
    const need = targets[level];
    const slice = candidates.slice(cursor, cursor + need);
    cursor += slice.length;
    for (const entry of slice) {
      vocab.push({
        id: `ko-${id++}`,
        term: entry.term,
        english: entry.english,
        level,
        pos: "other",
      });
    }
    console.log(`KO ${level}: ${slice.length}`);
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
    vocab.slice(0, 5).map((w) =>
      w.reading
        ? `${w.term}（${w.reading}）→ ${w.english}`
        : `${w.term} → ${w.english}`
    )
  );
}

function main() {
  const only = process.argv[2]; // optional: ja | ko
  if (!only || only === "ja") writeLang("ja", buildJapanese());
  if (!only || only === "ko") writeLang("ko", buildKorean());
}

main();
