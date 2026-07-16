import type { PhraseItem, PhraseLevel } from "@/types/phrases";
import phrases from "@/data/de/phrases.json";

export const PHRASE_LEVELS: PhraseLevel[] = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

const BANK = phrases as PhraseItem[];

export function getPhrases(): PhraseItem[] {
  return BANK;
}

export function getPhrasesByLevels(levels: PhraseLevel[]): PhraseItem[] {
  return BANK.filter((p) => levels.includes(p.level));
}

export function getPhraseById(id: string): PhraseItem | undefined {
  return BANK.find((p) => p.id === id);
}
