import type { JlptLevel, QuizMode } from "@/types/vocabulary";

export interface GrammarItem {
  id: string;
  level: JlptLevel;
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
  levelStats: Record<JlptLevel, { answered: number; correct: number }>;
}

export interface GrammarCompletion {
  level: JlptLevel;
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
  count: number;
  mode: QuizMode;
  levels: JlptLevel[];
}
