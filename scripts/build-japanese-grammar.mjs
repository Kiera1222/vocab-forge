import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SOURCE = "/tmp/vocab-src/ja-grammar-source.json";
const SOURCE_URL =
  "https://raw.githubusercontent.com/jkindrix/japanese-language-data/main/data/grammar/grammar.json";
const LEVELS = ["N5", "N4", "N3", "N2", "N1"];

function candidates(pattern) {
  return [
    ...new Set(
      (String(pattern).match(/[\u3040-\u30ff\u3400-\u9fff々]+/g) || []).filter(
        (text) => text.length > 0 && text !== "ます" && text !== "ない"
      )
    ),
  ].sort((a, b) => b.length - a.length);
}

function makeCloze(sentence, answer) {
  const index = sentence.indexOf(answer);
  if (index < 0) return null;
  return `${sentence.slice(0, index)}___${sentence.slice(index + answer.length)}`;
}

async function main() {
  if (!fs.existsSync(SOURCE)) {
    fs.mkdirSync(path.dirname(SOURCE), { recursive: true });
    const response = await fetch(SOURCE_URL);
    if (!response.ok) {
      throw new Error(`Could not download grammar source: ${response.status}`);
    }
    fs.writeFileSync(SOURCE, await response.text());
  }

  const source = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
  const points = source.grammar_points || [];
  const items = [];
  let id = 0;

  for (const point of points) {
    if (!LEVELS.includes(point.level)) continue;
    const answers = candidates(point.pattern);
    if (answers.length === 0) continue;

    let examplesAdded = 0;
    for (const example of point.examples || []) {
      const answer = answers.find((text) => example.japanese.includes(text));
      if (!answer) continue;
      const sentence = makeCloze(example.japanese, answer);
      if (!sentence || (sentence.match(/___/g) || []).length !== 1) continue;

      items.push({
        id: `ja-grammar-${id++}`,
        level: point.level,
        pattern: point.pattern,
        meaning: point.meaning_en,
        sentence,
        english: example.english,
        answers: [answer],
      });
      examplesAdded += 1;
      if (examplesAdded >= 3) break;
    }
  }

  const out = path.join(ROOT, "src/data/ja/grammar.json");
  fs.writeFileSync(out, JSON.stringify(items));
  const counts = {};
  for (const item of items) {
    counts[item.level] = (counts[item.level] || 0) + 1;
  }
  console.log(`Wrote ${items.length} → ${out}`, counts);
}

await main();
