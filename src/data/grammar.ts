import deGrammar from "@/data/de/grammar.json";
import frGrammar from "@/data/fr/grammar.json";
import esGrammar from "@/data/es/grammar.json";
import ptGrammar from "@/data/pt/grammar.json";
import itGrammar from "@/data/it/grammar.json";
import jaGrammar from "@/data/ja/grammar.json";
import koGrammar from "@/data/ko/grammar.json";
import arGrammar from "@/data/ar/grammar.json";
import laGrammar from "@/data/la/grammar.json";
import ruGrammar from "@/data/ru/grammar.json";
import { getLevelsForLanguage } from "@/lib/levels";
import type { GrammarItem } from "@/types/grammar";
import type { LanguageCode, Level } from "@/types/vocabulary";

const BANKS: Record<LanguageCode, GrammarItem[]> = {
  de: deGrammar as GrammarItem[],
  fr: frGrammar as GrammarItem[],
  es: esGrammar as GrammarItem[],
  pt: ptGrammar as GrammarItem[],
  it: itGrammar as GrammarItem[],
  ja: jaGrammar as GrammarItem[],
  ko: koGrammar as GrammarItem[],
  ar: arGrammar as GrammarItem[],
  la: laGrammar as GrammarItem[],
  ru: ruGrammar as GrammarItem[],
};

export function getGrammarLevels(lang: LanguageCode): Level[] {
  return getLevelsForLanguage(lang);
}

export function getGrammar(lang: LanguageCode): GrammarItem[] {
  return BANKS[lang] ?? [];
}

export function getGrammarByLevels(
  lang: LanguageCode,
  levels: Level[]
): GrammarItem[] {
  return getGrammar(lang).filter((item) => levels.includes(item.level));
}

export function getGrammarById(
  lang: LanguageCode,
  id: string
): GrammarItem | undefined {
  return getGrammar(lang).find((item) => item.id === id);
}
