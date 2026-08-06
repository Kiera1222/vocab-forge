import { getChallengeCategories } from "@/data/challenge";
import { getArticleOverall } from "@/lib/articles-storage";
import { getChallengeOverall } from "@/lib/challenge-storage";
import { getGrammarOverall } from "@/lib/grammar-storage";
import { getPhraseOverallCompletion } from "@/lib/phrases-storage";
import { getOverallCompletion } from "@/lib/storage";
import type { LanguageCode } from "@/types/vocabulary";

export function getLanguageOverallCompletion(lang: LanguageCode): {
  mastered: number;
  total: number;
  percent: number;
} {
  const parts = [
    getOverallCompletion(lang),
    getPhraseOverallCompletion(lang),
    getGrammarOverall(lang),
    getArticleOverall(lang),
    ...getChallengeCategories(lang).map((category) =>
      getChallengeOverall(category)
    ),
  ];

  const mastered = parts.reduce((sum, part) => sum + part.mastered, 0);
  const total = parts.reduce((sum, part) => sum + part.total, 0);

  return {
    mastered,
    total,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}
