import type {
  CefrLevel,
  JlptLevel,
  LanguageCode,
  Level,
  TopikLevel,
} from "@/types/vocabulary";

export const CEFR_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const JLPT_LEVELS: JlptLevel[] = ["N5", "N4", "N3", "N2", "N1"];
export const TOPIK_LEVELS: TopikLevel[] = ["1", "2", "3", "4", "5", "6"];

/** Union of every framework level (used for typed Record defaults). */
export const ALL_LEVELS: Level[] = [
  ...CEFR_LEVELS,
  ...JLPT_LEVELS,
  ...TOPIK_LEVELS,
];

export function getLevelsForLanguage(lang: LanguageCode): Level[] {
  switch (lang) {
    case "ja":
      return [...JLPT_LEVELS];
    case "ko":
      return [...TOPIK_LEVELS];
    default:
      return [...CEFR_LEVELS];
  }
}

export function formatLevelLabel(lang: LanguageCode, level: Level): string {
  if (lang === "ko") return `${level}급`;
  return level;
}

export function getLevelFrameworkLabel(lang: LanguageCode): string {
  switch (lang) {
    case "ja":
      return "JLPT levels";
    case "ko":
      return "TOPIK levels";
    case "ar":
      return "ALPT levels";
    case "la":
      return "LatinCert levels";
    case "ru":
      return "TORFL levels";
    default:
      return "CEFR levels";
  }
}
