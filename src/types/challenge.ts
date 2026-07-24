import type { JlptLevel, QuizMode } from "@/types/vocabulary";

export type ChallengeCategory =
  | "starter"
  | "kana"
  | "basic"
  | "cloze"
  | "pattern"
  | "vocab"
  | "exam"
  | "exam-grammar"
  | "exam-vocab"
  | "exam-kanji"
  | "exam-synonym"
  | "exam-usage"
  | "exam-context"
  | "exam-order"
  | "exam-orthography"
  | "exam-formation";

export interface ChallengeItem {
  id: string;
  category: ChallengeCategory;
  level: JlptLevel;
  pattern: string;
  meaning: string;
  sentence: string;
  english: string;
  answers: string[];
  options: string[];
  explanation?: string;
}

export interface ChallengeWrongEntry {
  challengeId: string;
  consecutiveCorrect: number;
  wrongCount: number;
  lastWrongAt: number;
}

export interface ChallengeStats {
  totalAnswered: number;
  totalCorrect: number;
  sessionsCompleted: number;
  levelStats: Partial<Record<JlptLevel, { answered: number; correct: number }>>;
}

export interface ChallengeCompletion {
  level: JlptLevel;
  mastered: number;
  total: number;
  percent: number;
}

export interface ChallengeQuestion {
  item: ChallengeItem;
  options: string[];
  correctIndex: number;
}

export interface ChallengeQuizConfig {
  category: ChallengeCategory;
  count: number;
  mode: QuizMode;
  levels: JlptLevel[];
}

export const CHALLENGE_CATEGORIES: ChallengeCategory[] = [
  "starter",
  "kana",
  "basic",
  "cloze",
  "pattern",
  "vocab",
  "exam",
  "exam-grammar",
  "exam-vocab",
  "exam-kanji",
  "exam-synonym",
  "exam-usage",
  "exam-context",
  "exam-order",
  "exam-orthography",
  "exam-formation",
];

export const CHALLENGE_CATEGORY_LABELS: Record<ChallengeCategory, string> = {
  starter: "Starter vocab",
  kana: "Kana",
  basic: "Basic conjugation",
  cloze: "Sentence cloze",
  pattern: "Sentence patterns",
  vocab: "Kanji reading",
  exam: "All exam items",
  "exam-grammar": "Grammar form",
  "exam-vocab": "Vocab in context",
  "exam-kanji": "Kanji reading (exam)",
  "exam-synonym": "Synonyms",
  "exam-usage": "Word usage",
  "exam-context": "Passage cloze",
  "exam-order": "Word order",
  "exam-orthography": "Orthography",
  "exam-formation": "Word formation",
};

export const CHALLENGE_CATEGORY_GROUPS: Array<{
  id: string;
  label: string;
  categories: ChallengeCategory[];
}> = [
  {
    id: "beginner",
    label: "Beginner",
    categories: ["starter", "kana"],
  },
  {
    id: "drills",
    label: "Drills",
    categories: ["basic", "cloze", "pattern", "vocab"],
  },
  {
    id: "exam",
    label: "JLPT exam",
    categories: [
      "exam",
      "exam-grammar",
      "exam-vocab",
      "exam-kanji",
      "exam-synonym",
      "exam-usage",
      "exam-context",
      "exam-order",
      "exam-orthography",
      "exam-formation",
    ],
  },
];

export function isChallengeCategory(value: string): value is ChallengeCategory {
  return CHALLENGE_CATEGORIES.includes(value as ChallengeCategory);
}
