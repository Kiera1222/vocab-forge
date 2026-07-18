import type {
  PhraseCompletion,
  PhraseLevel,
  PhraseQuizStats,
  PhraseWrongEntry,
} from "@/types/phrases";
import type { LanguageCode } from "@/types/vocabulary";
import { getPhraseLevels, getPhrases } from "@/data/phrases";

function keys(lang: LanguageCode) {
  const prefix = `${lang}-phrases`;
  return {
    wrong: `${prefix}-wrong-answers`,
    stats: `${prefix}-stats`,
    mastered: `${prefix}-mastered`,
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function emptyLevelStats(): Record<
  PhraseLevel,
  { answered: number; correct: number }
> {
  return (["A1", "A2", "B1", "B2", "C1", "C2", "N5", "N4", "N3", "N2", "N1", "1", "2", "3", "4", "5", "6"] as PhraseLevel[]).reduce(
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

export function getPhraseWrongAnswers(lang: LanguageCode): PhraseWrongEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(keys(lang).wrong);
    return raw ? (JSON.parse(raw) as PhraseWrongEntry[]) : [];
  } catch {
    return [];
  }
}

function saveWrong(lang: LanguageCode, entries: PhraseWrongEntry[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(keys(lang).wrong, JSON.stringify(entries));
}

export function getPhraseMasteredIds(lang: LanguageCode): Set<string> {
  if (!isBrowser()) return new Set();
  try {
    const raw = localStorage.getItem(keys(lang).mastered);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function saveMastered(lang: LanguageCode, ids: Set<string>): void {
  if (!isBrowser()) return;
  localStorage.setItem(keys(lang).mastered, JSON.stringify([...ids]));
}

export function recordPhraseAnswer(
  lang: LanguageCode,
  phraseId: string,
  isCorrect: boolean
): void {
  if (!isBrowser()) return;
  const entries = getPhraseWrongAnswers(lang);
  const mastered = getPhraseMasteredIds(lang);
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

  saveWrong(lang, entries);
  saveMastered(lang, mastered);
}

export function getPhraseCompletionByLevel(
  lang: LanguageCode,
  levels: PhraseLevel[] = getPhraseLevels(lang)
): PhraseCompletion[] {
  const actualLevels = levels.length > 0 ? levels : getPhraseLevels(lang);
  const bank = getPhrases(lang);
  const mastered = getPhraseMasteredIds(lang);
  const wrongIds = new Set(getPhraseWrongAnswers(lang).map((e) => e.phraseId));

  return actualLevels.map((level) => {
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
  lang: LanguageCode,
  levels?: PhraseLevel[]
): { mastered: number; total: number; percent: number } {
  const rows = getPhraseCompletionByLevel(lang, levels ?? getPhraseLevels(lang));
  const mastered = rows.reduce((s, r) => s + r.mastered, 0);
  const total = rows.reduce((s, r) => s + r.total, 0);
  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function getPhraseStats(lang: LanguageCode): PhraseQuizStats {
  if (!isBrowser()) return emptyStats();
  try {
    const raw = localStorage.getItem(keys(lang).stats);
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
  lang: LanguageCode,
  isCorrect: boolean,
  level: PhraseLevel
): void {
  if (!isBrowser()) return;
  const stats = getPhraseStats(lang);
  stats.totalAnswered += 1;
  if (isCorrect) stats.totalCorrect += 1;
  stats.levelStats[level].answered += 1;
  if (isCorrect) stats.levelStats[level].correct += 1;
  localStorage.setItem(keys(lang).stats, JSON.stringify(stats));
}

export function incrementPhraseSessions(lang: LanguageCode): void {
  if (!isBrowser()) return;
  const stats = getPhraseStats(lang);
  stats.sessionsCompleted += 1;
  localStorage.setItem(keys(lang).stats, JSON.stringify(stats));
}

export function clearPhraseWrongAnswers(lang: LanguageCode): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).wrong);
}

export function clearPhraseStats(lang: LanguageCode): void {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(lang).stats);
  localStorage.removeItem(keys(lang).mastered);
}
