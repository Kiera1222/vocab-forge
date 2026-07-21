import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const LANGUAGES = ["de", "fr", "es", "pt", "it", "ja", "ko", "ar", "la", "ru"];

let hasErrors = false;

for (const lang of LANGUAGES) {
  const file = path.join(ROOT, "src", "data", lang, "grammar.json");
  const bank = JSON.parse(fs.readFileSync(file, "utf8"));
  const ids = new Set();
  const counts = {};
  const answersByLevel = {};

  for (const item of bank) {
    const blanks = (item.sentence.match(/___/g) || []).length;
    const errors = [];
    if (!item.id || ids.has(item.id)) errors.push("missing or duplicate id");
    if (blanks < 1 || blanks > 2) errors.push(`${blanks} blanks`);
    if (blanks !== item.answers?.length) errors.push("answer count mismatch");
    if (!item.pattern || !item.meaning || !item.english) {
      errors.push("missing explanatory text");
    }
    if (errors.length) {
      hasErrors = true;
      console.error(`${lang}:${item.id ?? "unknown"}: ${errors.join(", ")}`);
    }
    ids.add(item.id);
    counts[item.level] = (counts[item.level] || 0) + 1;
    answersByLevel[item.level] ??= new Set();
    answersByLevel[item.level].add(item.answers.join(" · "));
  }

  for (const [level, answers] of Object.entries(answersByLevel)) {
    if (answers.size < 4) {
      hasErrors = true;
      console.error(`${lang}:${level}: fewer than four distinct option answers`);
    }
  }
  console.log(lang, bank.length, counts);
}

if (hasErrors) process.exitCode = 1;
