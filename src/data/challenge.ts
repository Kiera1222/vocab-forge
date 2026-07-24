import jaStarter from "@/data/ja/challenge/starter.json";
import jaKana from "@/data/ja/challenge/kana.json";
import jaBasic from "@/data/ja/challenge/basic.json";
import jaCloze from "@/data/ja/challenge/cloze.json";
import jaPattern from "@/data/ja/challenge/pattern.json";
import jaVocab from "@/data/ja/challenge/vocab.json";
import jaExam from "@/data/ja/challenge/exam.json";
import jaExamGrammar from "@/data/ja/challenge/exam-grammar.json";
import jaExamVocab from "@/data/ja/challenge/exam-vocab.json";
import jaExamKanji from "@/data/ja/challenge/exam-kanji.json";
import jaExamSynonym from "@/data/ja/challenge/exam-synonym.json";
import jaExamUsage from "@/data/ja/challenge/exam-usage.json";
import jaExamContext from "@/data/ja/challenge/exam-context.json";
import jaExamOrder from "@/data/ja/challenge/exam-order.json";
import jaExamOrthography from "@/data/ja/challenge/exam-orthography.json";
import jaExamFormation from "@/data/ja/challenge/exam-formation.json";
import { JLPT_LEVELS } from "@/lib/levels";
import type { ChallengeCategory, ChallengeItem } from "@/types/challenge";
import { CHALLENGE_CATEGORIES } from "@/types/challenge";
import type { JlptLevel, LanguageCode } from "@/types/vocabulary";

const JA_BANKS: Record<ChallengeCategory, ChallengeItem[]> = {
  starter: jaStarter as ChallengeItem[],
  kana: jaKana as ChallengeItem[],
  basic: jaBasic as ChallengeItem[],
  cloze: jaCloze as ChallengeItem[],
  pattern: jaPattern as ChallengeItem[],
  vocab: jaVocab as ChallengeItem[],
  exam: jaExam as ChallengeItem[],
  "exam-grammar": jaExamGrammar as ChallengeItem[],
  "exam-vocab": jaExamVocab as ChallengeItem[],
  "exam-kanji": jaExamKanji as ChallengeItem[],
  "exam-synonym": jaExamSynonym as ChallengeItem[],
  "exam-usage": jaExamUsage as ChallengeItem[],
  "exam-context": jaExamContext as ChallengeItem[],
  "exam-order": jaExamOrder as ChallengeItem[],
  "exam-orthography": jaExamOrthography as ChallengeItem[],
  "exam-formation": jaExamFormation as ChallengeItem[],
};

const BANKS: Partial<
  Record<LanguageCode, Partial<Record<ChallengeCategory, ChallengeItem[]>>>
> = {
  ja: JA_BANKS,
};

export function getChallengeCategories(lang: LanguageCode): ChallengeCategory[] {
  if (lang !== "ja") return [];
  return CHALLENGE_CATEGORIES.filter(
    (category) => (JA_BANKS[category]?.length ?? 0) > 0
  );
}

export function getChallengeLevels(): JlptLevel[] {
  return [...JLPT_LEVELS];
}

export function getChallenge(
  lang: LanguageCode,
  category: ChallengeCategory
): ChallengeItem[] {
  return BANKS[lang]?.[category] ?? [];
}

export function getChallengeByLevels(
  lang: LanguageCode,
  category: ChallengeCategory,
  levels: JlptLevel[]
): ChallengeItem[] {
  return getChallenge(lang, category).filter((item) =>
    levels.includes(item.level)
  );
}

export function getChallengeById(
  lang: LanguageCode,
  id: string
): ChallengeItem | undefined {
  for (const category of getChallengeCategories(lang)) {
    const match = getChallenge(lang, category).find((item) => item.id === id);
    if (match) return match;
  }
  return undefined;
}

export function getChallengeCounts(lang: LanguageCode) {
  const categories = getChallengeCategories(lang);
  return Object.fromEntries(
    categories.map((category) => [
      category,
      getChallenge(lang, category).length,
    ])
  ) as Partial<Record<ChallengeCategory, number>>;
}
