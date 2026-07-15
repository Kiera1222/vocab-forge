export type LanguageCode =
  | "de"
  | "fr"
  | "es"
  | "pt"
  | "it"
  | "ja"
  | "ko"
  | "ar"
  | "la"
  | "ru";

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type JlptLevel = "N5" | "N4" | "N3" | "N2" | "N1";
export type TopikLevel = "1" | "2" | "3" | "4" | "5" | "6";

export type Level = CefrLevel | JlptLevel | TopikLevel;

export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "other";

export interface VocabularyWord {
  id: string;
  /** Lemma in the target language. */
  term: string;
  english: string;
  level: Level;
  pos: PartOfSpeech;
  /** Definite article when known (e.g. der, le, el). */
  article?: string;
  /** Phonetic reading (e.g. Japanese kana). */
  reading?: string;
}

export interface WrongAnswerEntry {
  wordId: string;
  consecutiveCorrect: number;
  wrongCount: number;
  lastWrongAt: number;
}

export interface QuizStats {
  totalAnswered: number;
  totalCorrect: number;
  sessionsCompleted: number;
  levelStats: Record<Level, { answered: number; correct: number }>;
}

export interface LevelCompletion {
  level: Level;
  mastered: number;
  total: number;
  percent: number;
}

export type QuizMode = "mixed" | "wrong-only";

export interface QuizQuestion {
  word: VocabularyWord;
  options: VocabularyWord[];
  correctIndex: number;
}

export interface QuizConfig {
  count: number;
  mode: QuizMode;
  levels: Level[];
}
