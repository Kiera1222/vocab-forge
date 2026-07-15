import { getLevelsForLanguage, getWordsByLevels } from "@/data/vocabulary";
import { getWrongAnswers } from "@/lib/storage";
import type {
  LanguageCode,
  Level,
  QuizConfig,
  QuizMode,
  QuizQuestion,
  VocabularyWord,
} from "@/types/vocabulary";

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickRandom<T>(array: T[], count: number): T[] {
  return shuffle(array).slice(0, count);
}

function buildQuestion(
  word: VocabularyWord,
  pool: VocabularyWord[]
): QuizQuestion {
  const distractors = pickRandom(
    pool.filter((w) => w.id !== word.id),
    3
  );
  const options = shuffle([word, ...distractors]);
  const correctIndex = options.findIndex((o) => o.id === word.id);
  return { word, options, correctIndex };
}

export function generateQuiz(
  lang: LanguageCode,
  config: QuizConfig
): QuizQuestion[] {
  const { count, mode, levels } = config;
  const pool = getWordsByLevels(lang, levels);
  if (pool.length === 0) return [];

  const wrongEntries = getWrongAnswers(lang);
  const wrongWordIds = new Set(wrongEntries.map((e) => e.wordId));
  const wrongWords = pool.filter((w) => wrongWordIds.has(w.id));
  const newWords = pool.filter((w) => !wrongWordIds.has(w.id));

  let selectedWords: VocabularyWord[];

  if (mode === "wrong-only") {
    selectedWords = pickRandom(wrongWords, Math.min(count, wrongWords.length));
  } else {
    const wrongCount = Math.min(Math.round(count * 0.3), wrongWords.length);
    const newCount = count - wrongCount;
    const fromWrong = pickRandom(wrongWords, wrongCount);
    const fromNew = pickRandom(newWords, Math.min(newCount, newWords.length));
    selectedWords = shuffle([...fromWrong, ...fromNew]);

    if (selectedWords.length < count) {
      const usedIds = new Set(selectedWords.map((w) => w.id));
      const remaining = pool.filter((w) => !usedIds.has(w.id));
      const extra = pickRandom(remaining, count - selectedWords.length);
      selectedWords = shuffle([...selectedWords, ...extra]);
    }
  }

  return selectedWords.map((word) => buildQuestion(word, pool));
}

export const QUIZ_COUNTS = [10, 20, 50] as const;

export function parseQuizConfig(
  searchParams: URLSearchParams,
  lang: LanguageCode
): QuizConfig {
  const countParam = parseInt(searchParams.get("count") ?? "10", 10);
  const count = QUIZ_COUNTS.includes(countParam as (typeof QUIZ_COUNTS)[number])
    ? countParam
    : 10;

  const mode = (searchParams.get("mode") ?? "mixed") as QuizMode;
  const validMode: QuizMode = mode === "wrong-only" ? "wrong-only" : "mixed";

  const validLevels = new Set<string>(getLevelsForLanguage(lang));
  const levelsParam = searchParams.get("levels");
  const levels: Level[] = levelsParam
    ? (levelsParam.split(",").filter((l) => validLevels.has(l)) as Level[])
    : [];

  return { count, mode: validMode, levels };
}
