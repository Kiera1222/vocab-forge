import { GRAMMAR_LEVELS, getGrammar } from "@/data/grammar";
import type {
  GrammarCompletion,
  GrammarStats,
  GrammarWrongEntry,
} from "@/types/grammar";
import type { JlptLevel } from "@/types/vocabulary";

const keys = {
  wrong: "ja-grammar-wrong-answers",
  stats: "ja-grammar-stats",
  mastered: "ja-grammar-mastered",
};

function isBrowser() {
  return typeof window !== "undefined";
}

function emptyLevelStats(): Record<
  JlptLevel,
  { answered: number; correct: number }
> {
  return GRAMMAR_LEVELS.reduce(
    (acc, level) => {
      acc[level] = { answered: 0, correct: 0 };
      return acc;
    },
    {} as Record<JlptLevel, { answered: number; correct: number }>
  );
}

function emptyStats(): GrammarStats {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    sessionsCompleted: 0,
    levelStats: emptyLevelStats(),
  };
}

export function getGrammarWrongAnswers(): GrammarWrongEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(keys.wrong);
    return raw ? (JSON.parse(raw) as GrammarWrongEntry[]) : [];
  } catch {
    return [];
  }
}

function getMastered(): Set<string> {
  if (!isBrowser()) return new Set();
  try {
    const raw = localStorage.getItem(keys.mastered);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function recordGrammarAnswer(id: string, isCorrect: boolean) {
  if (!isBrowser()) return;
  const wrong = getGrammarWrongAnswers();
  const mastered = getMastered();
  const index = wrong.findIndex((entry) => entry.grammarId === id);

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
        grammarId: id,
        consecutiveCorrect: 0,
        wrongCount: 1,
        lastWrongAt: Date.now(),
      });
    }
  }

  localStorage.setItem(keys.wrong, JSON.stringify(wrong));
  localStorage.setItem(keys.mastered, JSON.stringify([...mastered]));
}

export function getGrammarCompletion(
  levels: JlptLevel[] = GRAMMAR_LEVELS
): GrammarCompletion[] {
  const bank = getGrammar();
  const mastered = getMastered();
  const wrong = new Set(getGrammarWrongAnswers().map((entry) => entry.grammarId));
  return levels.map((level) => {
    const total = bank.filter((item) => item.level === level).length;
    const masteredCount = bank.filter(
      (item) =>
        item.level === level &&
        mastered.has(item.id) &&
        !wrong.has(item.id)
    ).length;
    return {
      level,
      mastered: masteredCount,
      total,
      percent: total > 0 ? Math.round((masteredCount / total) * 100) : 0,
    };
  });
}

export function getGrammarOverall(levels?: JlptLevel[]) {
  const rows = getGrammarCompletion(levels);
  const mastered = rows.reduce((sum, row) => sum + row.mastered, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function getGrammarStats(): GrammarStats {
  if (!isBrowser()) return emptyStats();
  try {
    const raw = localStorage.getItem(keys.stats);
    if (!raw) return emptyStats();
    const stats = JSON.parse(raw) as GrammarStats;
    return {
      ...emptyStats(),
      ...stats,
      levelStats: { ...emptyLevelStats(), ...stats.levelStats },
    };
  } catch {
    return emptyStats();
  }
}

export function updateGrammarStats(isCorrect: boolean, level: JlptLevel) {
  if (!isBrowser()) return;
  const stats = getGrammarStats();
  stats.totalAnswered += 1;
  if (isCorrect) stats.totalCorrect += 1;
  stats.levelStats[level].answered += 1;
  if (isCorrect) stats.levelStats[level].correct += 1;
  localStorage.setItem(keys.stats, JSON.stringify(stats));
}

export function incrementGrammarSessions() {
  if (!isBrowser()) return;
  const stats = getGrammarStats();
  stats.sessionsCompleted += 1;
  localStorage.setItem(keys.stats, JSON.stringify(stats));
}

export function clearGrammarWrongAnswers() {
  if (!isBrowser()) return;
  localStorage.removeItem(keys.wrong);
}

export function clearGrammarStats() {
  if (!isBrowser()) return;
  localStorage.removeItem(keys.stats);
  localStorage.removeItem(keys.mastered);
}
