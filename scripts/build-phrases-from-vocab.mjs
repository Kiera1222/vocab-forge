import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const LANGS = ["fr", "es", "pt", "it", "ja", "ko", "ar", "la", "ru"];

const TEMPLATES = {
  fr: "On dit : « ___ ».",
  es: "Se dice: « ___ ».",
  pt: "Diz-se: « ___ ».",
  it: "Si dice: « ___ ».",
  ja: "次の表現: 「___」",
  ko: "다음 표현: \"___\"",
  ar: "التعبير: «___».",
  la: "Dicitur: \"___\".",
  ru: "Говорят: «___».",
};

function tokenize(term) {
  return String(term)
    .split(/\s+/)
    .map((t) => t.replace(/^[,.;:!?()"“”«»]+|[,.;:!?()"“”«»]+$/g, ""))
    .filter(Boolean);
}

function buildItem(lang, word, id) {
  const tokens = tokenize(word.term);
  if (tokens.length === 0) return null;
  const sentence = TEMPLATES[lang] || "___";
  const answers = tokens.length >= 2 ? [tokens[0], tokens[1]] : [tokens[0]];
  const blanked = tokens
    .map((t, i) => (i < answers.length ? "___" : t))
    .join(" ");
  return {
    id: `${lang}-phrase-${id}`,
    level: word.level,
    phrase: word.term,
    sentenceDe: sentence.replace("___", blanked),
    answers,
    english: word.english,
  };
}

for (const lang of LANGS) {
  const vocabFile = path.join(ROOT, "src/data", lang, "vocabulary.json");
  if (!fs.existsSync(vocabFile)) continue;
  const vocab = JSON.parse(fs.readFileSync(vocabFile, "utf8"));
  const byLevel = new Map();
  for (const word of vocab) {
    if (!byLevel.has(word.level)) byLevel.set(word.level, []);
    byLevel.get(word.level).push(word);
  }

  const out = [];
  let id = 0;
  for (const [level, entries] of byLevel.entries()) {
    const cap = Math.min(entries.length, 450);
    for (let i = 0; i < cap; i++) {
      const item = buildItem(lang, entries[i], id++);
      if (!item) continue;
      item.level = level;
      out.push(item);
    }
  }
  const outFile = path.join(ROOT, "src/data", lang, "phrases.json");
  fs.writeFileSync(outFile, JSON.stringify(out));
  console.log(`Wrote ${out.length} phrases → ${outFile}`);
}
