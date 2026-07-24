import {
  getChallengeByLevels,
  getChallengeLevels,
} from "@/data/challenge";
import { QUIZ_COUNTS } from "@/lib/quiz";
import { getChallengeWrongAnswers } from "@/lib/challenge-storage";
import type {
  ChallengeCategory,
  ChallengeItem,
  ChallengeQuestion,
  ChallengeQuizConfig,
} from "@/types/challenge";
import { isChallengeCategory } from "@/types/challenge";
import type { JlptLevel, QuizMode } from "@/types/vocabulary";

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pick<T>(array: T[], count: number) {
  return shuffle(array).slice(0, count);
}

function buildQuestion(item: ChallengeItem): ChallengeQuestion {
  const correctIndex = item.options.findIndex((option) =>
    item.answers.includes(option)
  );
  return {
    item,
    options: [...item.options],
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

export function generateChallengeQuiz(
  config: ChallengeQuizConfig
): ChallengeQuestion[] {
  const levels = config.levels.length ? config.levels : getChallengeLevels();
  const pool = getChallengeByLevels("ja", config.category, levels);
  const wrongIds = new Set(
    getChallengeWrongAnswers(config.category).map((entry) => entry.challengeId)
  );
  const wrong = pool.filter((item) => wrongIds.has(item.id));
  const fresh = pool.filter((item) => !wrongIds.has(item.id));

  let selected: ChallengeItem[];
  if (config.mode === "wrong-only") {
    selected = pick(wrong, Math.min(config.count, wrong.length));
  } else {
    const wrongCount = Math.min(Math.round(config.count * 0.3), wrong.length);
    selected = shuffle([
      ...pick(wrong, wrongCount),
      ...pick(fresh, config.count - wrongCount),
    ]);
  }
  return selected.map((item) => buildQuestion(item));
}

export function parseChallengeQuizConfig(
  params: URLSearchParams
): ChallengeQuizConfig {
  const rawCount = Number.parseInt(params.get("count") ?? "10", 10);
  const count = QUIZ_COUNTS.includes(rawCount as (typeof QUIZ_COUNTS)[number])
    ? rawCount
    : 10;
  const mode: QuizMode =
    params.get("mode") === "wrong-only" ? "wrong-only" : "mixed";
  const categoryParam = params.get("category") ?? "exam";
  const category: ChallengeCategory = isChallengeCategory(categoryParam)
    ? categoryParam
    : "exam";
  const valid = new Set<string>(getChallengeLevels());
  const levels = (params.get("levels") ?? "")
    .split(",")
    .filter((level) => valid.has(level)) as JlptLevel[];
  return { category, count, mode, levels };
}
