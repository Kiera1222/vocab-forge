import type { LanguageCode, VocabularyWord } from "@/types/vocabulary";

/** Format a lemma for quiz display, including article or reading when known. */
export function formatWord(
  word: Pick<VocabularyWord, "term" | "pos" | "article" | "reading">,
  lang?: LanguageCode
): string {
  if (lang === "ja" && word.reading && word.reading !== word.term) {
    return `${word.term}（${word.reading}）`;
  }
  if (word.pos === "noun" && word.article) {
    const article = word.article;
    // French / Italian elided articles attach without a space.
    if (article.endsWith("'")) {
      return `${article}${word.term}`;
    }
    return `${article} ${word.term}`;
  }
  return word.term;
}
