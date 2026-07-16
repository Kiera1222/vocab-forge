import type {
  PhraseCompletion,
  PhraseLevel,
  PhraseQuizStats,
  PhraseWrongEntry,
} from "@/types/phrases";
import { PHRASE_LEVELS, getPhrases } from "@/data/phrases";

const PREFIX = "de-phrases";

const keys = {
  wrong: `${PREFIX}-wrong-answers`,
  stats: `${PREFIX}-stats`,
  mastered: `${PREFIX}-mastered`,
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function emptyLevelStats(): Record<
  PhraseLevel,
  { answered: number; correct: number }
> {
  return PHRASE_LEVELS.reduce(
    (acc, level) => {
      acc[level] = { answered: 0, correct: 0 };
      return acc;
    },
    {} as Record<PhraseLevel, { answered: number; correct: number }>
  );
}

function emptyStats(): PhraseQuizStats {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    sessionsCompleted: 0,
    levelStats: emptyLevelStats(),
  };
}

export function getPhraseWrongAnswers(): PhraseWrongEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(keys.wrong);
    return raw ? (JSON.parse(raw) as PhraseWrongEntry[]) : [];
  } catch {
    return [];
  }
}

function saveWrong(entries: PhraseWrongEntry[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(keys.wrong, JSON.stringify(entries));
}

export function getPhraseMasteredIds(): Set<string> {
  if (!isBrowser()) return new Set();
  try {
    const raw = localStorage.getItem(keys.mastered);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function saveMastered(ids: Set<string>): void {
  if (!isBrowser()) return;
  localStorage.setItem(keys.mastered, JSON.stringify([...ids]));
}

export function recordPhraseAnswer(phraseId: string, isCorrect: boolean): void {
  if (!isBrowser()) return;
  const entries = getPhraseWrongAnswers();
  const mastered = getPhraseMasteredIds();
  const idx = entries.findIndex((e) => e.phraseId === phraseId);

  if (isCorrect) {
    if (idx >= 0) {
      entries[idx].consecutiveCorrect += 1;
      if (entries[idx].consecutiveCorrect >= 3) {
        entries.splice(idx, 1);
        mastered.add(phraseId);
      }
    } else {
      mastered.add(phraseId);
    }
  } else {
    mastered.delete(phraseId);
    if (idx >= 0) {
      entries[idx].wrongCount += 1;
      entries[idx].consecutiveCorrect = 0;
      entries[idx].lastWrongAt = Date.now();
    } else {
      entries.push({
        phraseId,
        consecutiveCorrect: 0,
        wrongCount: 1,
        lastWrongAt: Date.now(),
      });
    }
  }

  saveWrong(entries);
  saveMastered(mastered);
}

export function getPhraseCompletionByLevel(
  levels: PhraseLevel[] = PHRASE_LEVELS
): PhraseCompletion[] {
  const bank = getPhrases();
  const mastered = getPhraseMasteredIds();
  const wrongIds = new Set(getPhraseWrongAnswers().map((e) => e.phraseId));

  return levels.map((level) => {
    const total = bank.filter((p) => p.level === level).length;
    const masteredCount = bank.filter(
      (p) =>
        p.level === level && mastered.has(p.id) && !wrongIds.has(p.id)
    ).length;
    return {
      level,
      mastered: masteredCount,
      total,
      percent: total > 0 ? Math.round((masteredCount / total) * 100) : 0,
    };
  });
}

export function getPhraseOverallCompletion(
  levels?: PhraseLevel[]
): { mastered: number; total: number; percent: number } {
  const rows = getPhraseCompletionByLevel(levels);
  const mastered = rows.reduce((s, r) => s + r.mastered, 0);
  const total = rows.reduce((s, r) => s + r.total, 0);
  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function getPhraseStats(): PhraseQuizStats {
  if (!isBrowser()) return emptyStats();
  try {
    const raw = localStorage.getItem(keys.stats);
    if (!raw) return emptyStats();
    const stats = JSON.parse(raw) as PhraseQuizStats;
    return {
      ...emptyStats(),
      ...stats,
      levelStats: { ...emptyLevelStats(), ...stats.levelStats },
    };
  } catch {
    return emptyStats();
  }
}

export function updatePhraseStats(
  isCorrect: boolean,
  level: PhraseLevel
): void {
  if (!isBrowser()) return;
  const stats = getPhraseStats();
  stats.totalAnswered += 1;
  if (isCorrect) stats.totalCorrect += 1;
  stats.levelStats[level].answered += 1;
  if (isCorrect) stats.levelStats[level].correct += 1;
  localStorage.setItem(keys.stats, JSON.stringify(stats));
}

export function incrementPhraseSessions(): void {
  if (!isBrowser()) return;
  const stats = getPhraseStats();
  stats.sessionsCompleted += 1;
  localStorage.setItem(keys.stats, JSON.stringify(stats));
}

export function clearPhraseWrongAnswers(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys.wrong);
}

export function clearPhraseStats(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys.stats);
  localStorage.removeItem(keys.mastered);
}
