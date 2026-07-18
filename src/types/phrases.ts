import type { LanguageCode, Level, QuizMode } from "@/types/vocabulary";

export type PhraseLevel = Level;

export interface PhraseItem {
  id: string;
  level: PhraseLevel;
  /** Canonical phrase / idiom. */
  phrase: string;
  /** German sentence with 1–2 `___` blanks. */
  sentenceDe: string;
  /** Correct fill(s) for each blank, in order. */
  answers: string[];
  /** Figurative / idiomatic English meaning. */
  english: string;
  /** Literal word-for-word sense when available. */
  literal?: string;
}

export interface PhraseWrongEntry {
  phraseId: string;
  consecutiveCorrect: number;
  wrongCount: number;
  lastWrongAt: number;
}

export interface PhraseQuizStats {
  totalAnswered: number;
  totalCorrect: number;
  sessionsCompleted: number;
  levelStats: Record<PhraseLevel, { answered: number; correct: number }>;
}

export interface PhraseCompletion {
  level: PhraseLevel;
  mastered: number;
  total: number;
  percent: number;
}

export interface PhraseQuizQuestion {
  item: PhraseItem;
  /** Four option strings; for 2 blanks, shows “a · b”. */
  options: string[];
  correctIndex: number;
}

export interface PhraseQuizConfig {
  lang: LanguageCode;
  count: number;
  mode: QuizMode;
  levels: PhraseLevel[];
}
