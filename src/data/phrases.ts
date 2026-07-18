import type { PhraseItem, PhraseLevel } from "@/types/phrases";
import type { LanguageCode } from "@/types/vocabulary";
import { getLevelsForLanguage } from "@/lib/levels";
import dePhrases from "@/data/de/phrases.json";
import frPhrases from "@/data/fr/phrases.json";
import esPhrases from "@/data/es/phrases.json";
import ptPhrases from "@/data/pt/phrases.json";
import itPhrases from "@/data/it/phrases.json";
import jaPhrases from "@/data/ja/phrases.json";
import koPhrases from "@/data/ko/phrases.json";
import arPhrases from "@/data/ar/phrases.json";
import laPhrases from "@/data/la/phrases.json";
import ruPhrases from "@/data/ru/phrases.json";

const BANKS: Record<LanguageCode, PhraseItem[]> = {
  de: dePhrases as PhraseItem[],
  fr: frPhrases as PhraseItem[],
  es: esPhrases as PhraseItem[],
  pt: ptPhrases as PhraseItem[],
  it: itPhrases as PhraseItem[],
  ja: jaPhrases as PhraseItem[],
  ko: koPhrases as PhraseItem[],
  ar: arPhrases as PhraseItem[],
  la: laPhrases as PhraseItem[],
  ru: ruPhrases as PhraseItem[],
};

export function getPhraseLevels(lang: LanguageCode): PhraseLevel[] {
  return getLevelsForLanguage(lang);
}

export function getPhrases(lang: LanguageCode): PhraseItem[] {
  return BANKS[lang] ?? [];
}

export function getPhrasesByLevels(
  lang: LanguageCode,
  levels: PhraseLevel[]
): PhraseItem[] {
  return getPhrases(lang).filter((p) => levels.includes(p.level));
}

export function getPhraseById(
  lang: LanguageCode,
  id: string
): PhraseItem | undefined {
  return getPhrases(lang).find((p) => p.id === id);
}
