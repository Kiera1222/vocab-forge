#!/usr/bin/env node
/**
 * Builds exam-style reading comprehension banks for every language.
 * Passages are original practice materials modeled on common certification
 * reading formats — not copyrighted past papers.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REST } from "./articles-data/rest.mjs";
import { MORE } from "./articles-data/more.mjs";
import { ASIA_CLASSICS } from "./articles-data/asia.mjs";
import { CLASSICS } from "./articles-data/classics.mjs";
import { spawnSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data");

// German, French, Spanish, Portuguese, Italian, Korean, Arabic, Russian & Latin banks are generated separately (≥50 passages per level).
for (const [label, script] of [
  ["German", "build-german-articles.mjs"],
  ["French", "build-french-articles.mjs"],
  ["Spanish", "build-spanish-articles.mjs"],
  ["Portuguese", "build-portuguese-articles.mjs"],
  ["Italian", "build-italian-articles.mjs"],
  ["Korean", "build-korean-articles.mjs"],
  ["Arabic", "build-arabic-articles.mjs"],
  ["Russian", "build-russian-articles.mjs"],
  ["Latin", "build-latin-articles.mjs"],
]) {
  console.log(`Building ${label} article bank…`);
  const result = spawnSync(
    process.execPath,
    [join(dirname(fileURLToPath(import.meta.url)), script)],
    { stdio: "inherit" }
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function expand(lang, passages) {
  const items = [];
  let n = 0;
  for (const passage of passages) {
    passage.questions.forEach((q, qi) => {
      n += 1;
      if (!q.options.includes(q.answer)) {
        throw new Error(`${lang} ${passage.title}: answer missing from options`);
      }
      if (q.options.length !== 4) {
        throw new Error(`${lang} ${passage.title}: need 4 options`);
      }
      items.push({
        id: `${lang}-article-${String(passage.level).toLowerCase()}-${String(n).padStart(3, "0")}-q${qi + 1}`,
        level: passage.level,
        title: passage.title,
        source: passage.source,
        passage: passage.passage,
        passageEnglish: passage.passageEnglish,
        question: q.question,
        english: q.english,
        options: q.options,
        answers: [q.answer],
      });
    });
  }
  return items;
}

// `fr` / `es` are written by dedicated builders (not from REST).
const BANKS = {
  ...REST,
  ...MORE,
  ...ASIA_CLASSICS,
  ...CLASSICS,
};

mkdirSync(OUT, { recursive: true });

for (const lang of Object.keys(BANKS)) {
  const items = expand(lang, BANKS[lang]);
  const dir = join(OUT, lang);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "articles.json"),
    `${JSON.stringify(items, null, 2)}\n`,
    "utf8"
  );
  const byLevel = {};
  for (const item of items) {
    byLevel[item.level] = (byLevel[item.level] ?? 0) + 1;
  }
  console.log(`  ${lang}: ${items.length} items`, byLevel);
}

console.log(`Wrote articles for ${Object.keys(BANKS).length} languages.`);
