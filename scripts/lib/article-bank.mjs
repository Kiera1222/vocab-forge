/**
 * Shared helpers for large CEFR / TOPIK article banks.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const PER_LEVEL = 50;

export function pick(arr, i) {
  return arr[((i % arr.length) + arr.length) % arr.length];
}

export function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function q(question, english, options, answer) {
  if (!options.includes(answer)) throw new Error(`Answer missing: ${answer}`);
  if (options.length !== 4) throw new Error(`Need 4 options: ${question}`);
  return { question, english, options, answer };
}

export function article(level, title, source, passage, passageEnglish, questions) {
  return { level, title, source, passage, passageEnglish, questions };
}

export function compose(baseL, baseEn, extrasL, extrasEn, min, max, seed) {
  const lParts = [...baseL];
  const enParts = [...baseEn];
  const target = Math.min(max, Math.round(min + (max - min) * 0.45));
  let i = 0;
  while (wordCount(lParts.join("\n\n")) < target && i < extrasL.length * 14) {
    lParts.push(extrasL[(seed + i) % extrasL.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  while (wordCount(lParts.join("\n\n")) < min && i < extrasL.length * 20) {
    lParts.push(extrasL[(seed + i) % extrasL.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  let loc = lParts.join("\n\n");
  let en = enParts.join("\n\n");
  while (wordCount(loc) > max && lParts.length > baseL.length) {
    lParts.pop();
    enParts.pop();
    loc = lParts.join("\n\n");
    en = enParts.join("\n\n");
  }
  return { loc, en };
}

export function padToMin(loc, en, min, max, seed, addLoc, addEn) {
  let s = loc;
  let e = en;
  let i = 0;
  while (wordCount(s) < min && i < 40) {
    s = `${s}\n${addLoc[(seed + i) % addLoc.length]}`;
    e = `${e}\n${addEn[(seed + i) % addEn.length]}`;
    i += 1;
  }
  while (wordCount(s) > max && i > 0) {
    const sl = s.split("\n");
    const el = e.split("\n");
    sl.pop();
    el.pop();
    s = sl.join("\n");
    e = el.join("\n");
    i -= 1;
  }
  return { loc: s, en: e };
}

export function rotate(arr, seed) {
  const rot = seed % arr.length;
  return [...arr.slice(rot), ...arr.slice(0, rot)];
}

export function expand(lang, passages, ranges) {
  const items = [];
  let n = 0;
  for (const passage of passages) {
    if (!passage.passageEnglish) {
      throw new Error(`Missing passageEnglish: ${passage.title}`);
    }
    const [min, max] = ranges[passage.level];
    const wc = wordCount(passage.passage);
    if (wc < min || wc > max) {
      throw new Error(
        `${lang} ${passage.level} "${passage.title}" has ${wc} words (expected ${min}–${max})`
      );
    }
    passage.questions.forEach((question, qi) => {
      n += 1;
      if (!question.options.includes(question.answer) || question.options.length !== 4) {
        throw new Error(`Bad options: ${passage.title}`);
      }
      items.push({
        id: `${lang}-article-${String(passage.level).toLowerCase()}-${String(n).padStart(4, "0")}-q${qi + 1}`,
        level: passage.level,
        title: passage.title,
        source: passage.source,
        passage: passage.passage,
        passageEnglish: passage.passageEnglish,
        question: question.question,
        english: question.english,
        options: question.options,
        answers: [question.answer],
      });
    });
  }
  return items;
}

export function writeBank(outPath, lang, passages, ranges) {
  for (const level of Object.keys(ranges)) {
    const count = passages.filter((p) => p.level === level).length;
    if (count < PER_LEVEL) {
      throw new Error(`${lang} ${level} has only ${count} articles`);
    }
  }
  const items = expand(lang, passages, ranges);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(items, null, 2)}\n`, "utf8");

  const passageCount = {};
  const wordStats = {};
  const byLevel = {};
  for (const item of items) {
    byLevel[item.level] = (byLevel[item.level] ?? 0) + 1;
  }
  for (const p of passages) {
    passageCount[p.level] = (passageCount[p.level] ?? 0) + 1;
    const w = wordCount(p.passage);
    if (!wordStats[p.level]) wordStats[p.level] = { min: w, max: w, sum: 0, n: 0 };
    const s = wordStats[p.level];
    s.min = Math.min(s.min, w);
    s.max = Math.max(s.max, w);
    s.sum += w;
    s.n += 1;
  }
  console.log(`${lang} articles written:`, outPath);
  console.log("Passages per level:", passageCount);
  console.log("Question items per level:", byLevel);
  console.log("Word counts (min/avg/max):");
  for (const level of Object.keys(ranges)) {
    const s = wordStats[level];
    const avg = Math.round(s.sum / s.n);
    const [min, max] = ranges[level];
    console.log(`  ${level} (${min}–${max}): ${s.min} / ${avg} / ${s.max}`);
  }
  console.log("Total passages:", passages.length, "items:", items.length);
}
