import type { LanguageCode, Level, QuizMode } from "@/types/vocabulary";

export interface GrammarItem {
  id: string;
  level: Level;
  pattern: string;
  meaning: string;
  sentence: string;
  english: string;
  answers: string[];
}

export interface GrammarWrongEntry {
  grammarId: string;
  consecutiveCorrect: number;
  wrongCount: number;
  lastWrongAt: number;
}

export interface GrammarStats {
  totalAnswered: number;
  totalCorrect: number;
  sessionsCompleted: number;
  levelStats: Partial<Record<Level, { answered: number; correct: number }>>;
}

export interface GrammarCompletion {
  level: Level;
  mastered: number;
  total: number;
  percent: number;
}

export interface GrammarQuestion {
  item: GrammarItem;
  options: string[];
  correctIndex: number;
}

export interface GrammarQuizConfig {
  lang: LanguageCode;
  count: number;
  mode: QuizMode;
  levels: Level[];
}
