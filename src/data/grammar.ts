import grammar from "@/data/ja/grammar.json";
import { JLPT_LEVELS } from "@/lib/levels";
import type { GrammarItem } from "@/types/grammar";
import type { JlptLevel } from "@/types/vocabulary";

export const GRAMMAR_LEVELS: JlptLevel[] = [...JLPT_LEVELS];
const BANK = grammar as GrammarItem[];

export function getGrammar(): GrammarItem[] {
  return BANK;
}

export function getGrammarByLevels(levels: JlptLevel[]): GrammarItem[] {
  return BANK.filter((item) => levels.includes(item.level));
}

export function getGrammarById(id: string): GrammarItem | undefined {
  return BANK.find((item) => item.id === id);
}
