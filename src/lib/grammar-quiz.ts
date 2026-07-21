import { getGrammarByLevels, getGrammarLevels } from "@/data/grammar";
import { QUIZ_COUNTS } from "@/lib/quiz";
import { getGrammarWrongAnswers } from "@/lib/grammar-storage";
import type {
  GrammarItem,
  GrammarQuestion,
  GrammarQuizConfig,
} from "@/types/grammar";
import type { LanguageCode, Level, QuizMode } from "@/types/vocabulary";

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

function answer(item: GrammarItem) {
  return item.answers.join(" · ");
}

function buildQuestion(item: GrammarItem, pool: GrammarItem[]): GrammarQuestion {
  const correct = answer(item);
  const distractors = pick(
    pool.filter(
      (other) =>
        other.id !== item.id &&
        other.answers.length === item.answers.length &&
        answer(other) !== correct
    ),
    3
  ).map(answer);
  const options = shuffle([correct, ...distractors]);
  return {
    item,
    options,
    correctIndex: options.indexOf(correct),
  };
}

export function generateGrammarQuiz(
  config: GrammarQuizConfig
): GrammarQuestion[] {
  const levels = config.levels.length
    ? config.levels
    : getGrammarLevels(config.lang);
  const pool = getGrammarByLevels(config.lang, levels);
  const wrongIds = new Set(
    getGrammarWrongAnswers(config.lang).map((entry) => entry.grammarId)
  );
  const wrong = pool.filter((item) => wrongIds.has(item.id));
  const fresh = pool.filter((item) => !wrongIds.has(item.id));

  let selected: GrammarItem[];
  if (config.mode === "wrong-only") {
    selected = pick(wrong, Math.min(config.count, wrong.length));
  } else {
    const wrongCount = Math.min(Math.round(config.count * 0.3), wrong.length);
    selected = shuffle([
      ...pick(wrong, wrongCount),
      ...pick(fresh, config.count - wrongCount),
    ]);
  }
  return selected.map((item) => buildQuestion(item, pool));
}

export function parseGrammarQuizConfig(
  params: URLSearchParams,
  lang: LanguageCode
): GrammarQuizConfig {
  const rawCount = Number.parseInt(params.get("count") ?? "10", 10);
  const count = QUIZ_COUNTS.includes(rawCount as (typeof QUIZ_COUNTS)[number])
    ? rawCount
    : 10;
  const mode: QuizMode =
    params.get("mode") === "wrong-only" ? "wrong-only" : "mixed";
  const valid = new Set<string>(getGrammarLevels(lang));
  const levels = (params.get("levels") ?? "")
    .split(",")
    .filter((level) => valid.has(level)) as Level[];
  return { lang, count, mode, levels };
}
