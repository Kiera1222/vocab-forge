import { getPhraseLevels, getPhrasesByLevels } from "@/data/phrases";
import { getPhraseWrongAnswers } from "@/lib/phrases-storage";
import type {
  PhraseItem,
  PhraseLevel,
  PhraseQuizConfig,
  PhraseQuizQuestion,
} from "@/types/phrases";
import type { LanguageCode, QuizMode } from "@/types/vocabulary";
import { QUIZ_COUNTS } from "@/lib/quiz";

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickRandom<T>(array: T[], count: number): T[] {
  return shuffle(array).slice(0, count);
}

export function formatPhraseOption(answers: string[]): string {
  return answers.join(" · ");
}

function buildQuestion(
  item: PhraseItem,
  pool: PhraseItem[]
): PhraseQuizQuestion {
  const correct = formatPhraseOption(item.answers);
  const distractorAnswers = pickRandom(
    pool.filter(
      (p) =>
        p.id !== item.id &&
        formatPhraseOption(p.answers).toLowerCase() !== correct.toLowerCase() &&
        p.answers.length === item.answers.length
    ),
    3
  ).map((p) => formatPhraseOption(p.answers));

  while (distractorAnswers.length < 3) {
    const filler = pickRandom(
      pool.filter((p) => p.id !== item.id),
      1
    )[0];
    if (!filler) break;
    const text = formatPhraseOption(filler.answers.slice(0, item.answers.length));
    if (
      text &&
      text.toLowerCase() !== correct.toLowerCase() &&
      !distractorAnswers.includes(text)
    ) {
      distractorAnswers.push(text);
    } else {
      break;
    }
  }

  const options = shuffle([correct, ...distractorAnswers].slice(0, 4));
  while (options.length < 4) {
    options.push(`(option ${options.length + 1})`);
  }
  const correctIndex = options.findIndex(
    (o) => o.toLowerCase() === correct.toLowerCase()
  );
  return {
    item,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

export function generatePhraseQuiz(
  config: PhraseQuizConfig
): PhraseQuizQuestion[] {
  const { count, mode, levels, lang } = config;
  const pool = getPhrasesByLevels(
    lang,
    levels.length > 0 ? levels : getPhraseLevels(lang)
  );
  if (pool.length === 0) return [];

  const wrongIds = new Set(getPhraseWrongAnswers(lang).map((e) => e.phraseId));
  const wrongItems = pool.filter((p) => wrongIds.has(p.id));
  const newItems = pool.filter((p) => !wrongIds.has(p.id));

  let selected: PhraseItem[];
  if (mode === "wrong-only") {
    selected = pickRandom(wrongItems, Math.min(count, wrongItems.length));
  } else {
    const wrongCount = Math.min(Math.round(count * 0.3), wrongItems.length);
    const fromWrong = pickRandom(wrongItems, wrongCount);
    const fromNew = pickRandom(newItems, Math.min(count - wrongCount, newItems.length));
    selected = shuffle([...fromWrong, ...fromNew]);
    if (selected.length < count) {
      const used = new Set(selected.map((p) => p.id));
      const extra = pickRandom(
        pool.filter((p) => !used.has(p.id)),
        count - selected.length
      );
      selected = shuffle([...selected, ...extra]);
    }
  }

  return selected.map((item) => buildQuestion(item, pool));
}

export function parsePhraseQuizConfig(
  searchParams: URLSearchParams,
  lang: LanguageCode
): PhraseQuizConfig {
  const countParam = parseInt(searchParams.get("count") ?? "10", 10);
  const count = QUIZ_COUNTS.includes(countParam as (typeof QUIZ_COUNTS)[number])
    ? countParam
    : 10;
  const mode = (searchParams.get("mode") ?? "mixed") as QuizMode;
  const validMode: QuizMode = mode === "wrong-only" ? "wrong-only" : "mixed";
  const valid = new Set<string>(getPhraseLevels(lang));
  const levelsParam = searchParams.get("levels");
  const levels: PhraseLevel[] = levelsParam
    ? (levelsParam.split(",").filter((l) => valid.has(l)) as PhraseLevel[])
    : [];
  return { lang, count, mode: validMode, levels };
}
