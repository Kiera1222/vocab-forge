import { getArticles, getArticleLevels } from "@/data/articles";
import type {
  ArticleCompletion,
  ArticleStats,
  ArticleWrongEntry,
} from "@/types/articles";
import type { LanguageCode, Level } from "@/types/vocabulary";

function keys(lang: LanguageCode) {
  const prefix = `${lang}-articles`;
  return {
    wrong: `${prefix}-wrong-answers`,
    stats: `${prefix}-stats`,
    mastered: `${prefix}-mastered`,
  };
}

function isBrowser() {
  return typeof window !== "undefined";
}

function emptyLevelStats(
  lang: LanguageCode
): Partial<Record<Level, { answered: number; correct: number }>> {
  return Object.fromEntries(
    getArticleLevels(lang).map((level) => [
      level,
      { answered: 0, correct: 0 },
    ])
  );
}

function emptyStats(lang: LanguageCode): ArticleStats {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    sessionsCompleted: 0,
    levelStats: emptyLevelStats(lang),
  };
}

export function getArticleWrongAnswers(
  lang: LanguageCode
): ArticleWrongEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(keys(lang).wrong);
    return raw ? (JSON.parse(raw) as ArticleWrongEntry[]) : [];
  } catch {
    return [];
  }
}

function getMastered(lang: LanguageCode): Set<string> {
  if (!isBrowser()) return new Set();
  try {
    const raw = localStorage.getItem(keys(lang).mastered);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function recordArticleAnswer(
  lang: LanguageCode,
  id: string,
  isCorrect: boolean
) {
  if (!isBrowser()) return;
  const storageKeys = keys(lang);
  const wrong = getArticleWrongAnswers(lang);
  const mastered = getMastered(lang);
  const index = wrong.findIndex((entry) => entry.articleId === id);

  if (isCorrect) {
    if (index >= 0) {
      wrong[index].consecutiveCorrect += 1;
      if (wrong[index].consecutiveCorrect >= 3) {
        wrong.splice(index, 1);
        mastered.add(id);
      }
    } else {
      mastered.add(id);
    }
  } else {
    mastered.delete(id);
    if (index >= 0) {
      wrong[index].wrongCount += 1;
      wrong[index].consecutiveCorrect = 0;
      wrong[index].lastWrongAt = Date.now();
    } else {
      wrong.push({
        articleId: id,
        consecutiveCorrect: 0,
        wrongCount: 1,
        lastWrongAt: Date.now(),
      });
    }
  }

  localStorage.setItem(storageKeys.wrong, JSON.stringify(wrong));
  localStorage.setItem(storageKeys.mastered, JSON.stringify([...mastered]));
}

export function getArticleCompletion(
  lang: LanguageCode,
  levels: Level[] = getArticleLevels(lang)
): ArticleCompletion[] {
  const bank = getArticles(lang);
  const mastered = getMastered(lang);
  const wrong = new Set(
    getArticleWrongAnswers(lang).map((entry) => entry.articleId)
  );
  return levels.map((level) => {
    const levelItems = bank.filter((item) => item.level === level);
    const masteredCount = levelItems.filter(
      (item) => mastered.has(item.id) && !wrong.has(item.id)
    ).length;
    return {
      level,
      mastered: masteredCount,
      total: levelItems.length,
      percent:
        levelItems.length > 0
          ? Math.round((masteredCount / levelItems.length) * 100)
          : 0,
    };
  });
}

export function getArticleOverall(lang: LanguageCode, levels?: Level[]) {
  const rows = getArticleCompletion(lang, levels);
  const mastered = rows.reduce((sum, row) => sum + row.mastered, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function getArticleStats(lang: LanguageCode): ArticleStats {
  if (!isBrowser()) return emptyStats(lang);
  try {
    const raw = localStorage.getItem(keys(lang).stats);
    if (!raw) return emptyStats(lang);
    const stats = JSON.parse(raw) as ArticleStats;
    return {
      ...emptyStats(lang),
      ...stats,
      levelStats: { ...emptyLevelStats(lang), ...stats.levelStats },
    };
  } catch {
    return emptyStats(lang);
  }
}

export function updateArticleStats(
  lang: LanguageCode,
  isCorrect: boolean,
  level: Level
) {
  if (!isBrowser()) return;
  const stats = getArticleStats(lang);
  const levelStats = stats.levelStats[level] ?? {
    answered: 0,
    correct: 0,
  };
  stats.totalAnswered += 1;
  if (isCorrect) stats.totalCorrect += 1;
  levelStats.answered += 1;
  if (isCorrect) levelStats.correct += 1;
  stats.levelStats[level] = levelStats;
  localStorage.setItem(keys(lang).stats, JSON.stringify(stats));
}

export function incrementArticleSessions(lang: LanguageCode) {
  if (!isBrowser()) return;
  const stats = getArticleStats(lang);
  stats.sessionsCompleted += 1;
  localStorage.setItem(keys(lang).stats, JSON.stringify(stats));
}

export function clearArticleWrongAnswers(lang: LanguageCode) {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).wrong);
}

export function clearArticleStats(lang: LanguageCode) {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).stats);
  localStorage.removeItem(keys(lang).mastered);
}
