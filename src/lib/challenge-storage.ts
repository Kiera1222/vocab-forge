import {
  getChallenge,
  getChallengeByLevels,
  getChallengeLevels,
} from "@/data/challenge";
import type {
  ChallengeCategory,
  ChallengeCompletion,
  ChallengeStats,
  ChallengeWrongEntry,
} from "@/types/challenge";
import type { JlptLevel } from "@/types/vocabulary";

function keys(category: ChallengeCategory) {
  const prefix = `ja-challenge-${category}`;
  return {
    wrong: `${prefix}-wrong-answers`,
    stats: `${prefix}-stats`,
    mastered: `${prefix}-mastered`,
  };
}

function isBrowser() {
  return typeof window !== "undefined";
}

function emptyLevelStats(): Partial<
  Record<JlptLevel, { answered: number; correct: number }>
> {
  return Object.fromEntries(
    getChallengeLevels().map((level) => [level, { answered: 0, correct: 0 }])
  );
}

function emptyStats(): ChallengeStats {
  return {
    totalAnswered: 0,
    totalCorrect: 0,
    sessionsCompleted: 0,
    levelStats: emptyLevelStats(),
  };
}

export function getChallengeWrongAnswers(
  category: ChallengeCategory
): ChallengeWrongEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(keys(category).wrong);
    return raw ? (JSON.parse(raw) as ChallengeWrongEntry[]) : [];
  } catch {
    return [];
  }
}

function getMastered(category: ChallengeCategory): Set<string> {
  if (!isBrowser()) return new Set();
  try {
    const raw = localStorage.getItem(keys(category).mastered);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function recordChallengeAnswer(
  category: ChallengeCategory,
  id: string,
  isCorrect: boolean
) {
  if (!isBrowser()) return;
  const storageKeys = keys(category);
  const wrong = getChallengeWrongAnswers(category);
  const mastered = getMastered(category);
  const index = wrong.findIndex((entry) => entry.challengeId === id);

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
        challengeId: id,
        consecutiveCorrect: 0,
        wrongCount: 1,
        lastWrongAt: Date.now(),
      });
    }
  }

  localStorage.setItem(storageKeys.wrong, JSON.stringify(wrong));
  localStorage.setItem(storageKeys.mastered, JSON.stringify([...mastered]));
}

export function getChallengeCompletion(
  category: ChallengeCategory,
  levels: JlptLevel[] = getChallengeLevels()
): ChallengeCompletion[] {
  const bank = getChallenge("ja", category);
  const mastered = getMastered(category);
  const wrong = new Set(
    getChallengeWrongAnswers(category).map((entry) => entry.challengeId)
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

export function getChallengeOverall(
  category: ChallengeCategory,
  levels?: JlptLevel[]
) {
  const rows = getChallengeCompletion(category, levels);
  const mastered = rows.reduce((sum, row) => sum + row.mastered, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function getChallengeStats(category: ChallengeCategory): ChallengeStats {
  if (!isBrowser()) return emptyStats();
  try {
    const raw = localStorage.getItem(keys(category).stats);
    if (!raw) return emptyStats();
    const stats = JSON.parse(raw) as ChallengeStats;
    return {
      ...emptyStats(),
      ...stats,
      levelStats: { ...emptyLevelStats(), ...stats.levelStats },
    };
  } catch {
    return emptyStats();
  }
}

export function updateChallengeStats(
  category: ChallengeCategory,
  isCorrect: boolean,
  level: JlptLevel
) {
  if (!isBrowser()) return;
  const stats = getChallengeStats(category);
  const levelStats = stats.levelStats[level] ?? {
    answered: 0,
    correct: 0,
  };
  stats.totalAnswered += 1;
  if (isCorrect) stats.totalCorrect += 1;
  levelStats.answered += 1;
  if (isCorrect) levelStats.correct += 1;
  stats.levelStats[level] = levelStats;
  localStorage.setItem(keys(category).stats, JSON.stringify(stats));
}

export function incrementChallengeSessions(category: ChallengeCategory) {
  if (!isBrowser()) return;
  const stats = getChallengeStats(category);
  stats.sessionsCompleted += 1;
  localStorage.setItem(keys(category).stats, JSON.stringify(stats));
}

export function clearChallengeWrongAnswers(category: ChallengeCategory) {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(category).wrong);
}

export function clearChallengeStats(category: ChallengeCategory) {
  if (!isBrowser()) return;
  localStorage.removeItem(keys(category).stats);
  localStorage.removeItem(keys(category).mastered);
}

export function getChallengeCompletionForCategory(
  category: ChallengeCategory,
  levels?: JlptLevel[]
) {
  return getChallengeCompletion(category, levels ?? getChallengeLevels());
}

export function getChallengeBankSize(category: ChallengeCategory) {
  return getChallengeByLevels("ja", category, getChallengeLevels()).length;
}
