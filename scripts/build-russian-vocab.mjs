/**
 * Build Russian (TORFL / ТРКИ A1–C2) vocabulary bank.
 *
 * Primary: graded TORFL level word lists.
 * Fill: FrequencyWords + Facebook MUSE English glosses to shared bank targets.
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

const RU_STOP = new Set([
  "и", "в", "не", "на", "я", "что", "он", "с", "а", "как", "это", "по",
  "но", "они", "к", "у", "же", "вы", "за", "бы", "из", "ее", "мне", "есть",
  "их", "чтобы", "или", "мы", "ни", "о", "для", "же", "до", "при",
]);

function cleanEnglish(text) {
  if (!text) return "";
  let result = String(text)
    .split(/[,;|/]/)[0]
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .trim()
    .replace(/\s+/g, " ");
  if (result.length < 2 || result.length > 60) return "";
  if (/^[^A-Za-z]/.test(result)) return "";
  if (STOPWORDS.has(result.toLowerCase())) return "";
  return result;
}

function normalizePos(tag) {
  const t = String(tag || "").toLowerCase();
  if (t.includes("noun") || t.includes("имен") || t.includes("名词")) return "noun";
  if (t.includes("verb") || t.includes("глаг") || t.includes("动词")) return "verb";
  if (t.includes("adj") || t.includes("прилаг") || t.includes("形容词")) {
    return "adjective";
  }
  if (t.includes("adv") || t.includes("нареч") || t.includes("副词")) return "adverb";
  return "other";
}

function isUsefulRussian(word) {
  if (!word || word.length < 2 || word.length > 28) return false;
  if (!/^[а-яё-]{2,}$/i.test(word)) return false;
  if (RU_STOP.has(word.toLowerCase())) return false;
  return true;
}

function loadMuse() {
  const map = new Map();
  const file = path.join(SRC, "muse-ru-en.txt");
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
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

function buildRussian() {
  const muse = loadMuse();
  /** @type {Record<string, Array<{ term: string, english: string, pos: string }>>} */
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, []]));
  const used = new Set();

  for (const level of LEVELS) {
    const file = path.join(SRC, `torfl-${level}.json`);
    if (!fs.existsSync(file)) {
      throw new Error(`Missing TORFL list: ${file}`);
    }
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    let kept = 0;
    for (const entry of data.words || []) {
      const term = String(entry.russian || "").trim();
      const key = term.toLowerCase();
      if (!isUsefulRussian(key) || used.has(key)) continue;
      const english = muse.get(key);
      if (!english) continue;
      used.add(key);
      byLevel[level].push({
        term,
        english,
        pos: normalizePos(entry.pos),
      });
      kept++;
    }
    console.log(`RU ${level} TORFL seeds: ${kept}`);
  }

  const freq = fs
    .readFileSync(path.join(SRC, "freq-ru.txt"), "utf8")
    .trim()
    .split("\n")
    .map((line, index) => {
      const [word] = line.split(/\s+/);
      return { word, rank: index + 1 };
    })
    .filter((e) => isUsefulRussian(e.word) && muse.has(e.word.toLowerCase()));

  const fillers = [];
  for (const entry of freq) {
    const key = entry.word.toLowerCase();
    if (used.has(key)) continue;
    const english = muse.get(key);
    if (!english) continue;
    fillers.push({
      term: entry.word,
      english,
      pos: "other",
    });
  }
  console.log(`RU frequency fillers: ${fillers.length}`);

  let cursor = 0;
  for (const level of LEVELS) {
    const target = TARGETS[level];
    let added = 0;
    while (byLevel[level].length < target && cursor < fillers.length) {
      const item = fillers[cursor++];
      const key = item.term.toLowerCase();
      if (used.has(key)) continue;
      used.add(key);
      byLevel[level].push(item);
      added++;
    }
    console.log(
      `RU ${level}: ${byLevel[level].length} (filled +${added}, target ${target})`
    );
    if (byLevel[level].length < target) {
      throw new Error(
        `Unable to fill ${level}: got ${byLevel[level].length}, need ${target}`
      );
    }
  }

  const vocab = [];
  let id = 0;
  for (const level of LEVELS) {
    for (const entry of byLevel[level]) {
      vocab.push({
        id: `ru-${id++}`,
        term: entry.term,
        english: entry.english,
        level,
        pos: entry.pos,
      });
    }
  }
  return vocab;
}

function main() {
  const vocab = buildRussian();
  const dir = path.join(ROOT, "src/data", "ru");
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

main();
