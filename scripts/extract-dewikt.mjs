import fs from "fs";
import readline from "readline";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const IN_FILE = "/tmp/dewikt.jsonl";
const OUT_FILE = path.join(__dirname, ".data-cache", "dewikt-de-zh.json");
const ARTICLE_FILE = path.join(__dirname, ".data-cache", "dewikt-articles.json");

const GENDER_TO_ARTICLE = {
  masculine: "der",
  feminine: "die",
  neuter: "das",
  n: "das",
  m: "der",
  f: "die",
};

const POS_MAP = {
  noun: "noun",
  substantiv: "noun",
  verb: "verb",
  adj: "adjective",
  adjective: "adjective",
  adv: "adverb",
  adverb: "adverb",
};

function pickPos(pos) {
  if (!pos) return "other";
  return POS_MAP[pos.toLowerCase()] ?? "other";
}

function pickArticle(tags) {
  if (!Array.isArray(tags)) return undefined;
  for (const tag of tags) {
    if (GENDER_TO_ARTICLE[tag]) return GENDER_TO_ARTICLE[tag];
  }
  return undefined;
}

function cleanChinese(text) {
  return text
    .replace(/[（(].*?[）)]/g, "")
    .replace(/[;；].*$/, "")
    .replace(/^[的]/, "")
    .trim();
}

const hasCJK = (s) => /[\u4e00-\u9fff\u3400-\u4dbf]/.test(s);

async function main() {
  const stream = fs.createReadStream(IN_FILE, { encoding: "utf8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  const map = {};
  const articles = {};
  let lineCount = 0;
  let withZh = 0;

  for await (const line of rl) {
    lineCount += 1;
    if (lineCount % 100000 === 0) {
      process.stdout.write(`\rProcessed ${lineCount} lines, ${withZh} with zh`);
    }
    if (!line.trim()) continue;

    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }

    const word = entry.word;
    if (!word || entry.lang_code !== "de") continue;

    // Authoritative article from Wiktionary gender tags (all nouns).
    if (entry.pos === "noun") {
      const art = pickArticle(entry.tags);
      if (art) {
        const key = word.toLowerCase();
        if (!articles[key]) articles[key] = art;
      }
    }

    if (!Array.isArray(entry.translations)) continue;

    const zhList = entry.translations
      .filter((t) => t.lang_code === "zh" && t.word)
      .map((t) => cleanChinese(t.word))
      .filter((t) => t && hasCJK(t) && t.length <= 12);

    if (zhList.length === 0) continue;

    const seen = new Set();
    const chinese = [];
    for (const zh of zhList) {
      if (seen.has(zh)) continue;
      seen.add(zh);
      chinese.push(zh);
      if (chinese.length >= 3) break;
    }

    const key = word.toLowerCase();
    const pos = pickPos(entry.pos);
    const article = pos === "noun" ? pickArticle(entry.tags) : undefined;

    const existing = map[key];
    const candidate = {
      german: word,
      chinese: chinese.join("；"),
      pos,
      article,
    };

    if (!existing) {
      map[key] = candidate;
      withZh += 1;
    } else {
      if (!existing.article && candidate.article) existing.article = candidate.article;
      if (existing.pos === "other" && candidate.pos !== "other") existing.pos = candidate.pos;
    }
  }

  process.stdout.write(`\rProcessed ${lineCount} lines, ${withZh} with zh\n`);
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(map));
  console.log(`Wrote ${Object.keys(map).length} German→Chinese entries to ${OUT_FILE}`);
  fs.writeFileSync(ARTICLE_FILE, JSON.stringify(articles));
  console.log(`Wrote ${Object.keys(articles).length} noun articles to ${ARTICLE_FILE}`);
}

main();
