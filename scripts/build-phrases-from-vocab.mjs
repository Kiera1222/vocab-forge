/**
 * Legacy vocab-to-phrase generator — disabled.
 * Vocabulary gloss templates (e.g. 次の表現: 「___」) are not phrase quizzes.
 * Use language-specific idiom sources instead.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const LANGS = ["fr", "es", "pt", "it", "ja", "ko", "ar", "la", "ru"];

for (const lang of LANGS) {
  const outFile = path.join(ROOT, "src/data", lang, "phrases.json");
  if (!fs.existsSync(outFile)) continue;
  console.log(`Skipped vocab phrase generation for ${lang} (use real idiom data).`);
}
