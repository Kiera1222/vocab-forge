import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { filterPhraseBank } from "./phrase-filter.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const LANGS = ["de", "fr", "es", "pt", "it", "ja", "ko", "ar", "la", "ru"];

for (const lang of LANGS) {
  const file = path.join(ROOT, "src/data", lang, "phrases.json");
  if (!fs.existsSync(file)) continue;

  const bank = JSON.parse(fs.readFileSync(file, "utf8"));
  const kept = filterPhraseBank(bank);
  fs.writeFileSync(file, `${JSON.stringify(kept)}\n`);

  const counts = {};
  for (const item of kept) {
    counts[item.level] = (counts[item.level] || 0) + 1;
  }
  console.log(
    `${lang}: ${bank.length} → ${kept.length} (removed ${bank.length - kept.length})`,
    counts
  );
}
