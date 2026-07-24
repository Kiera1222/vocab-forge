/** Heuristics for phrase items that are really vocabulary gloss quizzes. */

export const VOCAB_SENTENCE_PATTERNS = [
  /^On dit\s*:\s*«[\s\S]*»\.?$/u,
  /^Se dice:\s*«[\s\S]*»\.?$/u,
  /^Diz-se:\s*«[\s\S]*»\.?$/u,
  /^Si dice:\s*«[\s\S]*»\.?$/u,
  /^次の表現:\s*「[\s\S]*」$/u,
  /^다음 표현:\s*"[\s\S]*"$/u,
  /^التعبير:\s*«[\s\S]*»\.?$/u,
  /^Dicitur:\s*"[\s\S]*"\.?$/u,
  /^Говорят:\s*«[\s\S]*»\.?$/u,
  /^Wie sagt man\?/u,
];

export function isVocabTranslationLike(item) {
  const sentence = String(item.sentenceDe || "").trim();
  const phrase = String(item.phrase || "").trim();
  const english = String(item.english || "").trim();

  for (const pattern of VOCAB_SENTENCE_PATTERNS) {
    if (pattern.test(sentence)) return true;
  }

  if (sentence.length > 100) {
    const blankCount = (sentence.match(/___/g) || []).length;
    if (blankCount <= 2 && !/[.!?]["'»»]?$/.test(sentence)) return true;
    if (sentence.split(/\s+/).length > 20 && blankCount <= 2) return true;
  }

  const phraseWords = phrase.split(/\s+/).filter(Boolean);
  if (phraseWords.length === 1) {
    const firstGloss = english.split(/[\/;,]/)[0].trim();
    if (/^to\s+[a-z]/i.test(firstGloss)) return true;
  }

  return false;
}

export function filterPhraseBank(bank) {
  return bank.filter((item) => !isVocabTranslationLike(item));
}
