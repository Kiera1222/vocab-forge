/**
 * Precomputes all Jabiko practice pools as JSON for import into this app.
 * Source: https://github.com/nurockplayer/Jabiko (cloned to .cache/jabiko)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ADJECTIVE_FORMS,
  TARGET_FORM_LABELS_I18N,
  VERB_FORMS,
} from "../../.cache/jabiko/src/domain/conjugation.ts";
import { buildClozeQuestionPool } from "../../.cache/jabiko/src/domain/cloze.ts";
import { clozeSentences } from "../../.cache/jabiko/src/domain/cloze-data.ts";
import { buildExamQuestionPool } from "../../.cache/jabiko/src/domain/examBlocks.ts";
import { buildKanaQuestionPool } from "../../.cache/jabiko/src/domain/kanaDrill.ts";
import {
  buildChoiceOptions,
  buildQuestionPool,
} from "../../.cache/jabiko/src/domain/practice.ts";
import { buildSentencePatternPool } from "../../.cache/jabiko/src/domain/sentencePatterns.ts";
import { starterVocabulary } from "../../.cache/jabiko/src/domain/starterVocabulary.ts";
import type { PracticeQuestion } from "../../.cache/jabiko/src/domain/types.ts";
import { vocabulary } from "../../.cache/jabiko/src/domain/vocabulary.ts";
import { jlptVocabulary } from "../../.cache/jabiko/src/domain/vocabulary-jlpt.ts";

type ChallengeCategory =
  | "starter"
  | "kana"
  | "basic"
  | "cloze"
  | "pattern"
  | "vocab"
  | "exam"
  | "exam-grammar"
  | "exam-vocab"
  | "exam-kanji"
  | "exam-synonym"
  | "exam-usage"
  | "exam-context"
  | "exam-order"
  | "exam-orthography"
  | "exam-formation";

type JlptLevel = "N1" | "N2" | "N3" | "N4" | "N5";

interface ChallengeItem {
  id: string;
  category: ChallengeCategory;
  level: JlptLevel;
  pattern: string;
  meaning: string;
  sentence: string;
  english: string;
  answers: string[];
  options: string[];
  explanation?: string;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = join(ROOT, "src/data/ja/challenge");

const EXAM_LABEL_TO_CATEGORY: Record<string, ChallengeCategory> = {
  文法形式選擇: "exam-grammar",
  詞彙填空: "exam-vocab",
  漢字読み: "exam-kanji",
  類義替換: "exam-synonym",
  詞彙用法: "exam-usage",
  文章脈絡: "exam-context",
  語順組合: "exam-order",
  表記: "exam-orthography",
  語形成: "exam-formation",
};

const ALL_CATEGORIES: ChallengeCategory[] = [
  "starter",
  "kana",
  "basic",
  "cloze",
  "pattern",
  "vocab",
  "exam",
  "exam-grammar",
  "exam-vocab",
  "exam-kanji",
  "exam-synonym",
  "exam-usage",
  "exam-context",
  "exam-order",
  "exam-orthography",
  "exam-formation",
];

function normalizeBlank(text: string): string {
  return text.replaceAll("＿＿＿", "___");
}

function pickEnglish(...values: Array<string | undefined>): string {
  for (const value of values) {
    if (value?.trim()) return value.trim();
  }
  return "";
}

function inferPatternLevel(patternId: string): JlptLevel {
  if (patternId.startsWith("n4-")) return "N4";
  if (patternId.startsWith("n5-") || patternId.startsWith("starter-")) {
    return "N5";
  }
  return "N4";
}

function levelForQuestion(question: PracticeQuestion): JlptLevel {
  if (question.vocabulary.level) return question.vocabulary.level;
  if (question.vocabulary.tags?.includes("sentence_pattern")) {
    return inferPatternLevel(question.vocabulary.surface);
  }
  return "N5";
}

function formLabel(question: PracticeQuestion): string {
  return (
    TARGET_FORM_LABELS_I18N[question.targetForm]?.en ?? question.targetForm
  );
}

function optionsFor(
  question: PracticeQuestion,
  pool: PracticeQuestion[],
  index: number
): string[] {
  if (question.options?.length === 4) return [...question.options];
  const built = buildChoiceOptions(question, pool, index);
  return built.length === 4 ? built : [];
}

function sentenceFor(
  question: PracticeQuestion,
  category: ChallengeCategory
): string {
  if (question.promptText) {
    if (category === "kana") return question.promptText;
    return normalizeBlank(question.promptText);
  }
  const surface = question.vocabulary.surface;
  if (
    category === "basic" ||
    category === "vocab" ||
    category === "starter"
  ) {
    return `${surface} → ___`;
  }
  return surface;
}

function englishFor(
  question: PracticeQuestion,
  category: ChallengeCategory
): string {
  const fromContext = pickEnglish(
    question.promptContextI18n?.en,
    question.promptContextZh,
    question.instructionI18n?.en,
    question.instructionZh,
    question.hintI18n?.en
  );
  if (fromContext) return fromContext;

  const surface = question.vocabulary.surface;
  if (category === "starter" || question.targetForm === "meaning") {
    return `What is the meaning of 「${surface}」?`;
  }
  if (category === "vocab" || question.targetForm === "reading") {
    return `What is the reading of 「${surface}」?`;
  }
  if (category === "kana") {
    return pickEnglish(
      question.instructionI18n?.en,
      question.instructionZh,
      "Choose the correct kana answer."
    );
  }
  if (category === "basic") {
    return `Conjugate 「${surface}」 to the ${formLabel(question)}.`;
  }
  return "";
}

function toItem(
  question: PracticeQuestion,
  category: ChallengeCategory,
  options: string[]
): ChallengeItem | null {
  if (options.length !== 4) return null;
  if (!question.expectedAnswers.some((answer) => options.includes(answer))) {
    return null;
  }

  const level = levelForQuestion(question);
  const meaning = pickEnglish(
    question.vocabulary.meaningI18n?.en,
    question.vocabulary.meaningZh
  );

  return {
    id: `${category}:${question.id}`,
    category,
    level,
    pattern: question.promptLabel ?? formLabel(question),
    meaning,
    sentence: sentenceFor(question, category),
    english: englishFor(question, category),
    answers: question.expectedAnswers,
    options,
    explanation: question.explanation,
  };
}

function buildFromPool(
  category: ChallengeCategory,
  pool: PracticeQuestion[]
): ChallengeItem[] {
  const items: ChallengeItem[] = [];
  pool.forEach((question, index) => {
    const options = optionsFor(question, pool, index);
    const item = toItem(question, category, options);
    if (item) items.push(item);
  });
  return items;
}

function buildBasic(): ChallengeItem[] {
  const targetForms = [
    ...new Set([...VERB_FORMS, ...ADJECTIVE_FORMS, "reading", "meaning"]),
  ] as PracticeQuestion["targetForm"][];
  const pool = buildQuestionPool(vocabulary, {
    partOfSpeech: "mixed",
    verbGroup: "all",
    targetForms,
  });
  return buildFromPool("basic", pool);
}

function buildStarter(): ChallengeItem[] {
  const pool = buildQuestionPool(starterVocabulary, {
    partOfSpeech: "mixed",
    verbGroup: "all",
    targetForms: ["meaning"],
  });
  return buildFromPool("starter", pool);
}

function buildVocab(): ChallengeItem[] {
  const pool = buildQuestionPool(jlptVocabulary, {
    partOfSpeech: "mixed",
    verbGroup: "all",
    targetForms: ["reading"],
  });
  return buildFromPool("vocab", pool);
}

function buildKana(): ChallengeItem[] {
  const pool = [
    ...buildKanaQuestionPool({ script: "hiragana" }),
    ...buildKanaQuestionPool({ script: "katakana" }),
  ];
  return buildFromPool("kana", pool);
}

function buildExamBanks(examPool: PracticeQuestion[]) {
  const banks: Partial<Record<ChallengeCategory, ChallengeItem[]>> = {
    exam: buildFromPool("exam", examPool),
  };

  for (const [label, category] of Object.entries(EXAM_LABEL_TO_CATEGORY)) {
    const sectionPool = examPool.filter(
      (question) => question.promptLabel === label
    );
    if (sectionPool.length > 0) {
      banks[category] = buildFromPool(category, sectionPool);
    }
  }

  return banks;
}

function writeBank(category: ChallengeCategory, items: ChallengeItem[]): number {
  const path = join(OUT_DIR, `${category}.json`);
  writeFileSync(path, `${JSON.stringify(items, null, 2)}\n`, "utf8");
  console.log(`  ${category}: ${items.length} items → ${path}`);
  return items.length;
}

mkdirSync(OUT_DIR, { recursive: true });

console.log("Generating Jabiko challenge banks…");

const clozePool = buildClozeQuestionPool(clozeSentences, vocabulary);
const patternPool = buildSentencePatternPool();
const examPool = buildExamQuestionPool(["N1", "N2", "N3", "N4", "N5"]);
const examBanks = buildExamBanks(examPool);

const counts: Partial<Record<ChallengeCategory, number>> = {
  starter: writeBank("starter", buildStarter()),
  kana: writeBank("kana", buildKana()),
  basic: writeBank("basic", buildBasic()),
  cloze: writeBank("cloze", buildFromPool("cloze", clozePool)),
  pattern: writeBank("pattern", buildFromPool("pattern", patternPool)),
  vocab: writeBank("vocab", buildVocab()),
};

for (const category of ALL_CATEGORIES) {
  if (category === "starter" || category === "kana" || category === "basic" ||
      category === "cloze" || category === "pattern" || category === "vocab") {
    continue;
  }
  const items = examBanks[category] ?? [];
  counts[category] = writeBank(category, items);
}

writeFileSync(
  join(OUT_DIR, "manifest.json"),
  `${JSON.stringify(
    {
      source: "https://jabiko.app",
      challenge: "https://jabiko.app/challenge",
      repository: "https://github.com/nurockplayer/Jabiko",
      importedAt: new Date().toISOString(),
      counts,
      notes: [
        "All Jabiko practice pools: starter, kana, basic, cloze, pattern, vocab, exam (full + by section).",
        "Reference-only content (grammar database, kanji lookup, articles) is not included.",
        "Session modes (daily, review, bookmarks) are not static banks.",
      ],
    },
    null,
    2
  )}\n`,
  "utf8"
);
console.log("Done.");
