import type { LanguageCode, Level, VocabularyWord } from "@/types/vocabulary";
import deVocab from "@/data/de/vocabulary.json";
import frVocab from "@/data/fr/vocabulary.json";
import esVocab from "@/data/es/vocabulary.json";
import ptVocab from "@/data/pt/vocabulary.json";
import itVocab from "@/data/it/vocabulary.json";
import jaVocab from "@/data/ja/vocabulary.json";
import koVocab from "@/data/ko/vocabulary.json";
import arVocab from "@/data/ar/vocabulary.json";
import laVocab from "@/data/la/vocabulary.json";
import ruVocab from "@/data/ru/vocabulary.json";
import {
  ALL_LEVELS,
  CEFR_LEVELS,
  getLevelsForLanguage,
} from "@/lib/levels";

export { ALL_LEVELS, CEFR_LEVELS, getLevelsForLanguage };
export { JLPT_LEVELS, TOPIK_LEVELS } from "@/lib/levels";

const BANKS: Record<LanguageCode, VocabularyWord[]> = {
  de: deVocab as VocabularyWord[],
  fr: frVocab as VocabularyWord[],
  es: esVocab as VocabularyWord[],
  pt: ptVocab as VocabularyWord[],
  it: itVocab as VocabularyWord[],
  ja: jaVocab as VocabularyWord[],
  ko: koVocab as VocabularyWord[],
  ar: arVocab as VocabularyWord[],
  la: laVocab as VocabularyWord[],
  ru: ruVocab as VocabularyWord[],
};

export function getVocabulary(lang: LanguageCode): VocabularyWord[] {
  return BANKS[lang] ?? [];
}

export function getWordsByLevels(
  lang: LanguageCode,
  levels: Level[]
): VocabularyWord[] {
  return getVocabulary(lang).filter((w) => levels.includes(w.level));
}

export function getWordById(
  lang: LanguageCode,
  id: string
): VocabularyWord | undefined {
  return getVocabulary(lang).find((w) => w.id === id);
}
