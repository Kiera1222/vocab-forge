import type { LanguageCode, Level, QuizMode } from "@/types/vocabulary";

export interface ArticleItem {
  id: string;
  level: Level;
  title: string;
  /** Short label, e.g. "Goethe B1 · Lesen" */
  source: string;
  passage: string;
  /** English translation of the passage (shown on review) */
  passageEnglish?: string;
  question: string;
  /** Optional English gloss of the question */
  english?: string;
  options: string[];
  answers: string[];
}

export interface ArticleWrongEntry {
  articleId: string;
  consecutiveCorrect: number;
  wrongCount: number;
  lastWrongAt: number;
}

export interface ArticleStats {
  totalAnswered: number;
  totalCorrect: number;
  sessionsCompleted: number;
  levelStats: Partial<Record<Level, { answered: number; correct: number }>>;
}

export interface ArticleCompletion {
  level: Level;
  mastered: number;
  total: number;
  percent: number;
}

export interface ArticleQuestion {
  item: ArticleItem;
  options: string[];
  correctIndex: number;
}

/** One reading passage with all of its comprehension questions. */
export interface ArticleSet {
  key: string;
  level: Level;
  title: string;
  source: string;
  passage: string;
  passageEnglish?: string;
  questions: ArticleQuestion[];
}

export interface ArticleQuizConfig {
  lang: LanguageCode;
  /** Number of articles (passages) per round */
  count: number;
  mode: QuizMode;
  levels: Level[];
}
