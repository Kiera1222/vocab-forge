import { getArticlesByLevels, getArticleLevels } from "@/data/articles";
import { QUIZ_COUNTS } from "@/lib/quiz";
import { getArticleWrongAnswers } from "@/lib/articles-storage";
import type {
  ArticleItem,
  ArticleQuestion,
  ArticleQuizConfig,
  ArticleSet,
} from "@/types/articles";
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

function articleKey(item: ArticleItem) {
  return `${item.level}::${item.title}::${item.passage}`;
}

function buildQuestion(item: ArticleItem): ArticleQuestion {
  const options =
    item.options.length === 4 ? shuffle([...item.options]) : [...item.options];
  const correctIndex = options.findIndex((option) =>
    item.answers.includes(option)
  );
  return {
    item,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

function groupArticles(items: ArticleItem[]): ArticleSet[] {
  const map = new Map<string, ArticleSet>();
  for (const item of items) {
    const key = articleKey(item);
    const existing = map.get(key);
    if (existing) {
      existing.questions.push(buildQuestion(item));
      if (!existing.passageEnglish && item.passageEnglish) {
        existing.passageEnglish = item.passageEnglish;
      }
    } else {
      map.set(key, {
        key,
        level: item.level,
        title: item.title,
        source: item.source,
        passage: item.passage,
        passageEnglish: item.passageEnglish,
        questions: [buildQuestion(item)],
      });
    }
  }
  return [...map.values()];
}

export function generateArticleQuiz(config: ArticleQuizConfig): ArticleSet[] {
  const levels = config.levels.length
    ? config.levels
    : getArticleLevels(config.lang);
  const pool = getArticlesByLevels(config.lang, levels);
  const groups = groupArticles(pool);
  const wrongIds = new Set(
    getArticleWrongAnswers(config.lang).map((entry) => entry.articleId)
  );

  const wrongGroups = groups.filter((group) =>
    group.questions.some((question) => wrongIds.has(question.item.id))
  );
  const freshGroups = groups.filter(
    (group) =>
      !group.questions.some((question) => wrongIds.has(question.item.id))
  );

  let selected: ArticleSet[];
  if (config.mode === "wrong-only") {
    selected = pick(wrongGroups, Math.min(config.count, wrongGroups.length));
  } else {
    const wrongCount = Math.min(
      Math.round(config.count * 0.3),
      wrongGroups.length
    );
    selected = shuffle([
      ...pick(wrongGroups, wrongCount),
      ...pick(freshGroups, config.count - wrongCount),
    ]);
  }
  return selected;
}

export function parseArticleQuizConfig(
  params: URLSearchParams,
  lang: LanguageCode
): ArticleQuizConfig {
  const rawCount = Number.parseInt(params.get("count") ?? "10", 10);
  const count = QUIZ_COUNTS.includes(rawCount as (typeof QUIZ_COUNTS)[number])
    ? rawCount
    : 10;
  const mode: QuizMode =
    params.get("mode") === "wrong-only" ? "wrong-only" : "mixed";
  const valid = new Set<string>(getArticleLevels(lang));
  const levels = (params.get("levels") ?? "")
    .split(",")
    .filter((level) => valid.has(level)) as Level[];
  return { lang, count, mode, levels };
}
