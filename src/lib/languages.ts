import type { LanguageCode } from "@/types/vocabulary";
import type { Level } from "@/types/vocabulary";
import {
  CEFR_LEVELS,
  JLPT_LEVELS,
  TOPIK_LEVELS,
  getLevelFrameworkLabel,
  getLevelsForLanguage,
} from "@/lib/levels";

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  native: string;
  framework: string;
  description: string;
  available: boolean;
  homeTitle: string;
  levels: Level[];
  levelLabel: string;
}

export const LANGUAGES: LanguageConfig[] = [
  {
    code: "de",
    name: "German",
    native: "Deutsch",
    framework: "Goethe A1–C2",
    description: "A1–C2 vocab drill with mistake review",
    available: true,
    homeTitle: "German Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("de"),
  },
  {
    code: "fr",
    name: "French",
    native: "Français",
    framework: "DELF–DALF A1–C2",
    description: "DELF–DALF aligned A1–C2 vocabulary practice",
    available: true,
    homeTitle: "French Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("fr"),
  },
  {
    code: "es",
    name: "Spanish",
    native: "Español",
    framework: "DELE A1–C2",
    description: "DELE-style A1–C2 vocabulary practice",
    available: true,
    homeTitle: "Spanish Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("es"),
  },
  {
    code: "pt",
    name: "Portuguese",
    native: "Português",
    framework: "CAPLE / CELPE-Bras A1–C2",
    description: "A1–C2 Portuguese vocabulary practice",
    available: true,
    homeTitle: "Portuguese Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("pt"),
  },
  {
    code: "it",
    name: "Italian",
    native: "Italiano",
    framework: "CILS / CELI A1–C2",
    description: "A1–C2 Italian vocabulary practice",
    available: true,
    homeTitle: "Italian Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("it"),
  },
  {
    code: "ja",
    name: "Japanese",
    native: "日本語",
    framework: "JLPT N5–N1",
    description: "JLPT vocabulary practice from N5 to N1",
    available: true,
    homeTitle: "Japanese Vocab Drill",
    levels: [...JLPT_LEVELS],
    levelLabel: getLevelFrameworkLabel("ja"),
  },
  {
    code: "ko",
    name: "Korean",
    native: "한국어",
    framework: "TOPIK 1–6",
    description: "TOPIK vocabulary practice from level 1 to 6",
    available: true,
    homeTitle: "Korean Vocab Drill",
    levels: [...TOPIK_LEVELS],
    levelLabel: getLevelFrameworkLabel("ko"),
  },
  {
    code: "ar",
    name: "Arabic",
    native: "العربية",
    framework: "ALPT A1–C2",
    description: "ALPT vocabulary practice, supplemented with CIMA / Hamza profiles",
    available: true,
    homeTitle: "Arabic Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("ar"),
  },
  {
    code: "la",
    name: "Latin",
    native: "Latina",
    framework: "LatinCert A1–C2",
    description: "LatinCert vocabulary practice, supplemented with Latinum lists",
    available: true,
    homeTitle: "Latin Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("la"),
  },
  {
    code: "ru",
    name: "Russian",
    native: "Русский",
    framework: "TORFL (ТРКИ) A1–C2",
    description: "TORFL / ТРКИ vocabulary practice from A1 to C2",
    available: true,
    homeTitle: "Russian Vocab Drill",
    levels: [...CEFR_LEVELS],
    levelLabel: getLevelFrameworkLabel("ru"),
  },
];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);

export function getLanguage(code: string): LanguageConfig | undefined {
  return LANGUAGES.find((l) => l.code === code);
}

export function isLanguageCode(value: string): value is LanguageCode {
  return LANGUAGE_CODES.includes(value as LanguageCode);
}

export { getLevelsForLanguage };
