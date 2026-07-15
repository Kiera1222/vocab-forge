import type {
  LanguageCode,
  Level,
  LevelCompletion,
  QuizStats,
  WrongAnswerEntry,
} from "@/types/vocabulary";
import { ALL_LEVELS, getLevelsForLanguage, getVocabulary } from "@/data/vocabulary";

const LEGACY_DE_PREFIX = "german-quiz";

function storagePrefix(lang: LanguageCode): string {
  return `${lang}-quiz`;
}

function keys(lang: LanguageCode) {
  const prefix = storagePrefix(lang);
  return {
    wrong: `${prefix}-wrong-answers`,
    stats: `${prefix}-stats`,
    mastered: `${prefix}-mastered`,
  };
}

function createEmptyLevelStats(): Record<Level, { answered: number; correct: number }> {
  return ALL_LEVELS.reduce(
    (acc, level) => {
      acc[level] = { answered: 0, correct: 0 };
      return acc;
    },
    {} as Record<Level, { answered: number; correct: number }>
  );
}

function createEmptyStats(): QuizStats {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    sessionsCompleted: 0,
    levelStats: createEmptyLevelStats(),
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/** One-time migrate legacy german-quiz-* keys to de-quiz-*. */
function migrateGermanKeysIfNeeded(): void {
  if (!isBrowser()) return;
  const de = keys("de");
  if (localStorage.getItem(de.stats) || localStorage.getItem(de.wrong)) return;

  const legacy = {
    wrong: `${LEGACY_DE_PREFIX}-wrong-answers`,
    stats: `${LEGACY_DE_PREFIX}-stats`,
    mastered: `${LEGACY_DE_PREFIX}-mastered`,
  };

  for (const [name, legacyKey] of Object.entries(legacy)) {
    const value = localStorage.getItem(legacyKey);
    if (value) {
      localStorage.setItem(de[name as keyof typeof de], value);
    }
  }
}

export function getWrongAnswers(lang: LanguageCode): WrongAnswerEntry[] {
  if (!isBrowser()) return [];
  if (lang === "de") migrateGermanKeysIfNeeded();
  try {
    const raw = localStorage.getItem(keys(lang).wrong);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveWrongAnswers(
  lang: LanguageCode,
  entries: WrongAnswerEntry[]
): void {
  if (!isBrowser()) return;
  localStorage.setItem(keys(lang).wrong, JSON.stringify(entries));
}

export function getMasteredWordIds(lang: LanguageCode): Set<string> {
  if (!isBrowser()) return new Set();
  if (lang === "de") migrateGermanKeysIfNeeded();
  try {
    const raw = localStorage.getItem(keys(lang).mastered);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function saveMasteredWordIds(lang: LanguageCode, ids: Set<string>): void {
  if (!isBrowser()) return;
  localStorage.setItem(keys(lang).mastered, JSON.stringify([...ids]));
}

/**
 * Mastered = answered correctly and not currently in the mistake bank.
 * Incorrect answers (and words still in review) do not count toward completion.
 */
export function recordAnswer(
  lang: LanguageCode,
  wordId: string,
  isCorrect: boolean
): void {
  const entries = getWrongAnswers(lang);
  const existing = entries.find((e) => e.wordId === wordId);
  const mastered = getMasteredWordIds(lang);

  if (isCorrect) {
    if (existing) {
      existing.consecutiveCorrect += 1;
      if (existing.consecutiveCorrect >= 3) {
        saveWrongAnswers(
          lang,
          entries.filter((e) => e.wordId !== wordId)
        );
        mastered.add(wordId);
        saveMasteredWordIds(lang, mastered);
        return;
      }
      mastered.delete(wordId);
      saveMasteredWordIds(lang, mastered);
    } else {
      mastered.add(wordId);
      saveMasteredWordIds(lang, mastered);
    }
  } else {
    mastered.delete(wordId);
    saveMasteredWordIds(lang, mastered);

    if (existing) {
      existing.consecutiveCorrect = 0;
      existing.wrongCount += 1;
      existing.lastWrongAt = Date.now();
    } else {
      entries.push({
        wordId,
        consecutiveCorrect: 0,
        wrongCount: 1,
        lastWrongAt: Date.now(),
      });
    }
  }

  saveWrongAnswers(lang, entries);
}

export function getLevelTotals(lang: LanguageCode): Record<Level, number> {
  const vocabulary = getVocabulary(lang);
  const levels = getLevelsForLanguage(lang);
  return levels.reduce(
    (acc, level) => {
      acc[level] = vocabulary.filter((w) => w.level === level).length;
      return acc;
    },
    {} as Record<Level, number>
  );
}

export function getCompletionByLevel(
  lang: LanguageCode,
  levels?: Level[]
): LevelCompletion[] {
  const activeLevels = levels?.length ? levels : getLevelsForLanguage(lang);
  const vocabulary = getVocabulary(lang);
  const mastered = getMasteredWordIds(lang);
  const wrongIds = new Set(getWrongAnswers(lang).map((e) => e.wordId));
  const totals = getLevelTotals(lang);

  return activeLevels.map((level) => {
    const total = totals[level] ?? 0;
    const masteredCount = vocabulary.filter(
      (w) =>
        w.level === level &&
        mastered.has(w.id) &&
        !wrongIds.has(w.id)
    ).length;
    const percent = total > 0 ? Math.round((masteredCount / total) * 100) : 0;
    return { level, mastered: masteredCount, total, percent };
  });
}

export function getOverallCompletion(
  lang: LanguageCode,
  levels?: Level[]
): { mastered: number; total: number; percent: number } {
  const rows = getCompletionByLevel(lang, levels);
  const mastered = rows.reduce((sum, row) => sum + row.mastered, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function getStats(lang: LanguageCode): QuizStats {
  if (!isBrowser()) return createEmptyStats();
  if (lang === "de") migrateGermanKeysIfNeeded();
  try {
    const raw = localStorage.getItem(keys(lang).stats);
    if (!raw) return createEmptyStats();
    const stats = JSON.parse(raw) as QuizStats;
    return {
      ...createEmptyStats(),
      ...stats,
      levelStats: { ...createEmptyLevelStats(), ...stats.levelStats },
    };
  } catch {
    return createEmptyStats();
  }
}

export function updateStats(
  lang: LanguageCode,
  isCorrect: boolean,
  level: Level
): void {
  if (!isBrowser()) return;
  const stats = getStats(lang);
  stats.totalAnswered += 1;
  if (isCorrect) stats.totalCorrect += 1;
  stats.levelStats[level].answered += 1;
  if (isCorrect) stats.levelStats[level].correct += 1;
  localStorage.setItem(keys(lang).stats, JSON.stringify(stats));
}

export function incrementSessionsCompleted(lang: LanguageCode): void {
  if (!isBrowser()) return;
  const stats = getStats(lang);
  stats.sessionsCompleted += 1;
  localStorage.setItem(keys(lang).stats, JSON.stringify(stats));
}

export function clearWrongAnswers(lang: LanguageCode): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).wrong);
}

export function clearMasteredWords(lang: LanguageCode): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).mastered);
}

export function clearStats(lang: LanguageCode): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).stats);
  clearMasteredWords(lang);
}
