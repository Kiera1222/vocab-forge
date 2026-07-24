/**
 * Build German phrases & idioms fill-in-the-blank bank (separate from vocab).
 *
 * Sources:
 * - EN Wiktionary extracts via kaikki (phrase / proverb / prep_phrase)
 * - Curated CEFR-oriented idiom seed for A1–B1 coverage
 * - Frequency from german-idiom-freq Redewendungen list (level banding)
 *
 * Each bank entry is a cloze item (1–2 blanks). Multiple cloze variants
 * may be derived from one phrase to meet level size targets.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { isVocabTranslationLike } from "./phrase-filter.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SRC = "/tmp/vocab-src";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const TARGETS = { A1: 60, A2: 60, B1: 320, B2: 720, C1: 1550, C2: 1550 };

const STOP = new Set([
  "der", "die", "das", "den", "dem", "des", "ein", "eine", "einer", "einem",
  "einen", "eines", "und", "oder", "aber", "als", "wie", "zu", "zum", "zur",
  "von", "vom", "mit", "bei", "nach", "aus", "auf", "an", "in", "im", "ins",
  "über", "unter", "vor", "für", "um", "gegen", "ohne", "durch", "bis",
  "sich", "nicht", "auch", "noch", "nur", "schon", "sehr", "was", "wer",
  "wo", "es", "er", "sie", "wir", "ihr", "man", "ich", "du", "mein", "dein",
  "sein", "ihr", "unser", "euer", "ist", "sind", "war", "waren", "hat",
  "haben", "wird", "werden", "kann", "können", "muss", "müssen", "soll",
  "am", "vom", "beim", "dass", "ob", "wenn", "weil", "denn", "mal", "so",
]);

/** Curated beginner–intermediate idioms with English + optional literal + cloze. */
const SEED = [
  {
    phrase: "Guten Tag",
    english: "hello / good day",
    literal: "good day",
    level: "A1",
    cloze: {
      sentenceDe: "___ ___, Herr Meier!",
      answers: ["Guten", "Tag"],
    },
  },
  {
    phrase: "auf Wiedersehen",
    english: "goodbye",
    literal: "until seeing again",
    level: "A1",
    cloze: {
      sentenceDe: "Also dann, ___ ___!",
      answers: ["auf", "Wiedersehen"],
    },
  },
  {
    phrase: "Es tut mir leid",
    english: "I'm sorry",
    literal: "it does me sorrow",
    level: "A1",
    cloze: {
      sentenceDe: "Es tut mir ___, dass ich zu spät bin.",
      answers: ["leid"],
    },
  },
  {
    phrase: "Keine Ahnung",
    english: "no idea / I don't know",
    literal: "no idea",
    level: "A1",
    cloze: { sentenceDe: "___ Ahnung — frag lieber Anna.", answers: ["Keine"] },
  },
  {
    phrase: "viel Glück",
    english: "good luck",
    literal: "much luck",
    level: "A1",
    cloze: { sentenceDe: "Viel ___ bei der Prüfung!", answers: ["Glück"] },
  },
  {
    phrase: "Kopf hoch",
    english: "cheer up",
    literal: "head up",
    level: "A1",
    cloze: {
      sentenceDe: "Kopf ___, das wird schon wieder!",
      answers: ["hoch"],
    },
  },
  {
    phrase: "Alles klar",
    english: "all right / got it",
    literal: "everything clear",
    level: "A1",
    cloze: {
      sentenceDe: "Alles ___? Dann können wir gehen.",
      answers: ["klar"],
    },
  },
  {
    phrase: "Kein Problem",
    english: "no problem",
    literal: "no problem",
    level: "A1",
    cloze: {
      sentenceDe: "Kein ___ — ich helfe dir gerne.",
      answers: ["Problem"],
    },
  },
  {
    phrase: "ab und zu",
    english: "now and then / occasionally",
    literal: "off and to",
    level: "A2",
    cloze: {
      sentenceDe: "Wir treffen uns ab und ___.",
      answers: ["zu"],
    },
  },
  {
    phrase: "immer wieder",
    english: "again and again",
    literal: "always again",
    level: "A2",
    cloze: {
      sentenceDe: "Er macht immer ___ denselben Fehler.",
      answers: ["wieder"],
    },
  },
  {
    phrase: "von Zeit zu Zeit",
    english: "from time to time",
    literal: "from time to time",
    level: "A2",
    cloze: {
      sentenceDe: "Von Zeit zu ___ gehe ich ins Theater.",
      answers: ["Zeit"],
    },
  },
  {
    phrase: "im Moment",
    english: "at the moment",
    literal: "in the moment",
    level: "A2",
    cloze: {
      sentenceDe: "Im ___ habe ich keine Zeit.",
      answers: ["Moment"],
    },
  },
  {
    phrase: "alles in Ordnung",
    english: "everything's fine",
    literal: "everything in order",
    level: "A2",
    cloze: {
      sentenceDe: "Ist bei dir alles in ___?",
      answers: ["Ordnung"],
    },
  },
  {
    phrase: "auf gar keinen Fall",
    english: "absolutely not / no way",
    literal: "on absolutely no case",
    level: "A2",
    cloze: {
      sentenceDe: "Das mache ich auf gar keinen ___!",
      answers: ["Fall"],
    },
  },
  {
    phrase: "jemanden auf den Arm nehmen",
    english: "to pull someone's leg",
    literal: "to take someone on the arm",
    level: "B1",
    cloze: {
      sentenceDe: "Nimm mich bitte nicht auf den ___!",
      answers: ["Arm"],
    },
  },
  {
    phrase: "den Nagel auf den Kopf treffen",
    english: "to hit the nail on the head",
    literal: "to hit the nail on the head",
    level: "B1",
    cloze: {
      sentenceDe: "Damit hast du den ___ auf den ___ getroffen.",
      answers: ["Nagel", "Kopf"],
    },
  },
  {
    phrase: "ins Gras beißen",
    english: "to bite the dust / die",
    literal: "to bite into the grass",
    level: "B1",
    cloze: {
      sentenceDe: "In dem Film muss der Bösewicht ins ___ beißen.",
      answers: ["Gras"],
    },
  },
  {
    phrase: "die Daumen drücken",
    english: "to keep one's fingers crossed",
    literal: "to press the thumbs",
    level: "B1",
    cloze: {
      sentenceDe: "Ich werde dir die ___ drücken!",
      answers: ["Daumen"],
    },
  },
  {
    phrase: "Schwein haben",
    english: "to be lucky",
    literal: "to have pig",
    level: "B1",
    cloze: {
      sentenceDe: "Diesmal hast du ganz schön ___ gehabt.",
      answers: ["Schwein"],
    },
  },
  {
    phrase: "aus dem Häuschen sein",
    english: "to be thrilled / beside oneself",
    literal: "to be out of the little house",
    level: "B1",
    cloze: {
      sentenceDe: "Sie war aus dem ___ über das Geschenk.",
      answers: ["Häuschen"],
    },
  },
  {
    phrase: "zwei Fliegen mit einer Klappe schlagen",
    english: "to kill two birds with one stone",
    literal: "to hit two flies with one swatter",
    level: "B1",
    cloze: {
      sentenceDe: "Damit schlagen wir zwei ___ mit einer ___.",
      answers: ["Fliegen", "Klappe"],
    },
  },
  {
    phrase: "um den heißen Brei herumreden",
    english: "to beat around the bush",
    literal: "to talk around the hot porridge",
    level: "B2",
    cloze: {
      sentenceDe: "Rede nicht um den heißen ___ herum!",
      answers: ["Brei"],
    },
  },
  {
    phrase: "das Fass zum Überlaufen bringen",
    english: "to be the last straw",
    literal: "to bring the barrel to overflowing",
    level: "B2",
    cloze: {
      sentenceDe: "Diese Bemerkung hat das ___ zum Überlaufen gebracht.",
      answers: ["Fass"],
    },
  },
  {
    phrase: "mit dem Kopf durch die Wand wollen",
    english: "to try the impossible by force",
    literal: "to want (to go) through the wall with one's head",
    level: "B2",
    cloze: {
      sentenceDe: "Du willst immer mit dem ___ durch die ___!",
      answers: ["Kopf", "Wand"],
    },
  },
  {
    phrase: "Klarschiff machen",
    english: "to tidy up / get things in order",
    literal: "to make clear ship",
    level: "B2",
    cloze: {
      sentenceDe: "Bevor die Gäste kommen, müssen wir ___ machen.",
      answers: ["Klarschiff"],
    },
  },
  {
    phrase: "ins kalte Wasser springen",
    english: "to jump in at the deep end",
    literal: "to jump into the cold water",
    level: "B2",
    cloze: {
      sentenceDe: "Im neuen Job musste sie sofort ins ___ Wasser springen.",
      answers: ["kalte"],
    },
  },
  {
    phrase: "etwas auf die lange Bank schieben",
    english: "to put something off / postpone",
    literal: "to shove something onto the long bench",
    level: "B2",
    cloze: {
      sentenceDe: "Schieb die Entscheidung nicht auf die lange ___!",
      answers: ["Bank"],
    },
  },
];

function cleanEnglish(text) {
  if (!text) return "";
  let result = String(text)
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/initialism of .*/i, "")
    .replace(/^synonym of .*/i, "")
    .split(/[;|]/)[0]
    .trim()
    .replace(/\s+/g, " ");
  if (result.length < 2 || result.length > 140) return "";
  if (/^[^A-Za-z“"„]/.test(result)) return "";
  return result;
}

function tokenize(phrase) {
  return String(phrase)
    .replace(/[„“"»«]/g, "")
    .split(/\s+/)
    .map((t) => t.replace(/^[,.;:!?()]+|[,.;:!?()]+$/g, ""))
    .filter(Boolean);
}

function blankableIndexes(tokens) {
  const idxs = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const core = t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
    if (core.length < 3) continue;
    if (STOP.has(core.toLowerCase())) continue;
    if (/^\d+$/.test(core)) continue;
    idxs.push(i);
  }
  return idxs;
}

function makeCloze(tokens, blankIdxs) {
  const answers = blankIdxs.map((i) => tokens[i]);
  const sentenceTokens = tokens.map((t, i) => (blankIdxs.includes(i) ? "___" : t));
  const sentenceDe = sentenceTokens.join(" ");
  if (!/[.!?]$/.test(sentenceDe)) return null;
  return { sentenceDe, answers };
}

function clozeVariants(phrase, maxVariants = 4) {
  const tokens = tokenize(phrase);
  if (tokens.length < 2) return [];
  const idxs = blankableIndexes(tokens);
  if (idxs.length === 0) return [];

  const variants = [];
  // single blanks
  for (const i of idxs) {
    const variant = makeCloze(tokens, [i]);
    if (variant) variants.push(variant);
    if (variants.length >= maxVariants) return variants;
  }
  // double blanks
  for (let a = 0; a < idxs.length; a++) {
    for (let b = a + 1; b < idxs.length; b++) {
      if (idxs[b] - idxs[a] > 4) continue;
      const variant = makeCloze(tokens, [idxs[a], idxs[b]]);
      if (variant) variants.push(variant);
      if (variants.length >= maxVariants) return variants;
    }
  }
  return variants;
}

function loadKaikkiFiles() {
  const files = [
    "de-phrases.jsonl",
    "de-proverbs.jsonl",
    "de-prep-phrases.jsonl",
  ];
  const items = [];
  for (const file of files) {
    const p = path.join(SRC, file);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").trim().split("\n")) {
      if (!line) continue;
      const o = JSON.parse(line);
      const glosses = (o.senses || []).flatMap((s) => s.glosses || []);
      const english = cleanEnglish(glosses[0] || "");
      if (!english) continue;
      const phrase = String(o.word || "").trim();
      if (!phrase || phrase.length < 3) continue;
      let literal = "";
      for (const g of glosses.slice(1)) {
        if (/literal|literally|lit\./i.test(g)) {
          literal = cleanEnglish(g.replace(/.*?(literally|lit\.)\s*/i, ""));
          break;
        }
      }
      const examples = (o.senses || [])
        .flatMap((s) => s.examples || [])
        .map((e) => ({
          de: String(e.text || e || "").trim(),
          en: cleanEnglish(e.english || e.translation || ""),
        }))
        .filter((e) => e.de.length > 3);
      items.push({
        phrase,
        english,
        literal,
        pos: o.pos || "phrase",
        examples,
        source: "kaikki",
      });
    }
  }
  return items;
}

function loadFrequencyMap() {
  const file = path.join(SRC, "redewendungen_final.txt");
  const map = new Map();
  if (!fs.existsSync(file)) return map;
  const lines = fs.readFileSync(file, "utf8").trim().split(/\r?\n/);
  const hdr = lines[0].split("\t");
  const iHead = hdr.indexOf("headword");
  const iFreq = hdr.indexOf("n_final");
  for (const line of lines.slice(1)) {
    const cols = line.split("\t");
    const head = (cols[iHead] || "").toLowerCase();
    const freq = Number(cols[iFreq] || 0) || 0;
    if (head) map.set(head, freq);
  }
  return map;
}

function preferredLevel(item, freqMap) {
  if (item.levelHint) return item.levelHint;
  if (item.pos === "proverb") return "C1";
  const freq = freqMap.get(item.phrase.toLowerCase()) || 0;
  if (freq >= 200) return "A2";
  if (freq >= 50) return "B1";
  if (freq >= 10) return "B2";
  if (freq >= 1) return "C1";
  if (item.pos === "prep_phrase") return "B1";
  return "C2";
}

function buildBank() {
  const freqMap = loadFrequencyMap();
  const kaik = loadKaikkiFiles();
  console.log(`Kaikki phrase-like entries: ${kaik.length}`);

  /** @type {Map<string, any>} */
  const byPhrase = new Map();

  for (const s of SEED) {
    const key = s.phrase.toLowerCase();
    byPhrase.set(key, {
      phrase: s.phrase,
      english: s.english,
      literal: s.literal || "",
      pos: "phrase",
      examples: [],
      levelHint: s.level,
      source: "seed",
      presetVariants: s.cloze
        ? [
            {
              sentenceDe: s.cloze.sentenceDe,
              answers: s.cloze.answers,
            },
          ]
        : [],
    });
  }

  for (const item of kaik) {
    const key = item.phrase.toLowerCase();
    if (!byPhrase.has(key)) byPhrase.set(key, item);
  }

  const pool = [...byPhrase.values()].map((item) => ({
    ...item,
    levelHint: preferredLevel(item, freqMap),
  }));
  console.log(`Unique phrases: ${pool.length}`);

  // Precompute cloze variants (more for rarer / higher items).
  for (const item of pool) {
    const max =
      item.levelHint === "A1" || item.levelHint === "A2"
        ? 2
        : item.levelHint === "B1"
          ? 3
          : 5;
    const variants = [...(item.presetVariants || [])];
    variants.push(...clozeVariants(item.phrase, max));

    // Example-based cloze only when the example itself is a full sentence.
    for (const ex of item.examples || []) {
      if (!ex.de || /___/.test(ex.de)) continue;
      if (ex.de.split(/\s+/).length < 4) continue;
      const toks = tokenize(ex.de);
      const idxs = blankableIndexes(toks);
      if (idxs.length === 0) continue;
      const single = makeCloze(toks, [idxs[0]]);
      if (single) {
        variants.unshift({
          ...single,
          englishOverride: ex.en || item.english,
        });
      }
      if (idxs.length > 1) {
        const double = makeCloze(toks, idxs.slice(0, 2));
        if (double) {
          variants.unshift({
            ...double,
            englishOverride: ex.en || item.english,
          });
        }
      }
    }

    const seen = new Set();
    item.variants = variants.filter((v) => {
      if (!v?.sentenceDe || !v.answers?.length || v.answers.length > 2) {
        return false;
      }
      if (!v.answers.every((a) => a && a !== "___" && a.length >= 2)) return false;
      const blanks = (v.sentenceDe.match(/___/g) || []).length;
      if (blanks < 1 || blanks > 2 || blanks !== v.answers.length) return false;
      if (
        isVocabTranslationLike({
          phrase: item.phrase,
          sentenceDe: v.sentenceDe,
          english: v.englishOverride || item.english,
          answers: v.answers,
        })
      ) {
        return false;
      }
      const k = v.sentenceDe + "|" + v.answers.join("|");
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, []]));
  const order = {
    A1: ["A1", "A2", "B1"],
    A2: ["A2", "A1", "B1"],
    B1: ["B1", "A2", "B2"],
    B2: ["B2", "B1", "C1"],
    C1: ["C1", "B2", "C2"],
    C2: ["C2", "C1", "B2"],
  };

  for (const level of LEVELS) {
    const target = TARGETS[level];
    const usedVariantKeys = new Set();
    const candidates = pool
      .slice()
      .sort((a, b) => {
        const ai = order[level].indexOf(a.levelHint);
        const bi = order[level].indexOf(b.levelHint);
        return (ai < 0 ? 9 : ai) - (bi < 0 ? 9 : bi);
      });

    for (const item of candidates) {
      if (byLevel[level].length >= target) break;
      for (const variant of item.variants) {
        if (byLevel[level].length >= target) break;
        const vk = `${item.phrase}::${variant.sentenceDe}::${variant.answers.join("|")}`;
        if (usedVariantKeys.has(vk)) continue;
        usedVariantKeys.add(vk);
        byLevel[level].push({
          phrase: item.phrase,
          sentenceDe: variant.sentenceDe,
          answers: variant.answers,
          english: variant.englishOverride || item.english,
          literal: item.literal || "",
          level,
        });
      }
    }
    console.log(`${level}: ${byLevel[level].length} (target ${target})`);
    if (byLevel[level].length < target) {
      console.warn(
        `Warning: ${level} only has ${byLevel[level].length}/${target} phrase items after filtering vocab-like entries.`
      );
    }
  }

  const bank = [];
  let id = 0;
  for (const level of LEVELS) {
    for (const item of byLevel[level]) {
      bank.push({
        id: `de-phrase-${id++}`,
        level,
        phrase: item.phrase,
        sentenceDe: item.sentenceDe,
        answers: item.answers,
        english: item.english,
        ...(item.literal ? { literal: item.literal } : {}),
      });
    }
  }
  return bank;
}

function main() {
  const bank = buildBank();
  const dir = path.join(ROOT, "src/data/de");
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, "phrases.json");
  fs.writeFileSync(out, JSON.stringify(bank));
  const counts = {};
  for (const item of bank) counts[item.level] = (counts[item.level] || 0) + 1;
  console.log(`Wrote ${bank.length} → ${out}`, counts);
  console.log("Sample:", JSON.stringify(bank[0], null, 2));
}

main();
