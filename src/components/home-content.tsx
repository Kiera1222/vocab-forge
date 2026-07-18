"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Badge } from "@/components/ui/badge";
import { LevelCompletionList } from "@/components/level-completion";
import { getLanguage } from "@/lib/languages";
import { formatLevelLabel } from "@/lib/levels";
import { getPhraseLevels } from "@/data/phrases";
import { GRAMMAR_LEVELS } from "@/data/grammar";
import {
  getCompletionByLevel,
  getOverallCompletion,
  getWrongAnswers,
} from "@/lib/storage";
import {
  getPhraseCompletionByLevel,
  getPhraseOverallCompletion,
  getPhraseWrongAnswers,
} from "@/lib/phrases-storage";
import {
  getGrammarCompletion,
  getGrammarOverall,
  getGrammarWrongAnswers,
} from "@/lib/grammar-storage";
import { QUIZ_COUNTS } from "@/lib/quiz";
import type { LanguageCode, Level, LevelCompletion } from "@/types/vocabulary";
import type { PhraseCompletion, PhraseLevel } from "@/types/phrases";
import type { GrammarCompletion } from "@/types/grammar";
import type { JlptLevel } from "@/types/vocabulary";

export function HomeContent({ lang }: { lang: LanguageCode }) {
  const config = getLanguage(lang)!;
  const phraseLevels = getPhraseLevels(lang);
  const hasGrammar = lang === "ja";
  const [quizType, setQuizType] = useState<
    "vocab" | "phrases" | "grammar"
  >("vocab");
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [selectedWordLevels, setSelectedWordLevels] = useState<Level[]>([]);
  const [selectedPhraseLevels, setSelectedPhraseLevels] = useState<PhraseLevel[]>([]);
  const [selectedGrammarLevels, setSelectedGrammarLevels] = useState<JlptLevel[]>([]);
  const [wordWrongCount, setWordWrongCount] = useState(0);
  const [phraseWrongCount, setPhraseWrongCount] = useState(0);
  const [grammarWrongCount, setGrammarWrongCount] = useState(0);
  const [wordCompletion, setWordCompletion] = useState<LevelCompletion[]>([]);
  const [phraseCompletion, setPhraseCompletion] = useState<PhraseCompletion[]>([]);
  const [grammarCompletion, setGrammarCompletion] = useState<GrammarCompletion[]>([]);
  const [wordOverall, setWordOverall] = useState({ mastered: 0, total: 0, percent: 0 });
  const [phraseOverall, setPhraseOverall] = useState({
    mastered: 0,
    total: 0,
    percent: 0,
  });
  const [grammarOverall, setGrammarOverall] = useState({
    mastered: 0,
    total: 0,
    percent: 0,
  });

  useEffect(() => {
    setWordWrongCount(getWrongAnswers(lang).length);
    setWordCompletion(getCompletionByLevel(lang));
    setWordOverall(getOverallCompletion(lang));
    setPhraseWrongCount(getPhraseWrongAnswers(lang).length);
    setPhraseCompletion(getPhraseCompletionByLevel(lang));
    setPhraseOverall(getPhraseOverallCompletion(lang));
    if (lang === "ja") {
      setGrammarWrongCount(getGrammarWrongAnswers().length);
      setGrammarCompletion(getGrammarCompletion());
      setGrammarOverall(getGrammarOverall());
    }
  }, [lang]);

  const toggleWordLevel = (level: Level) => {
    setSelectedWordLevels((prev) =>
      prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level]
    );
  };

  const togglePhraseLevel = (level: PhraseLevel) => {
    setSelectedPhraseLevels((prev) =>
      prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level]
    );
  };

  const toggleGrammarLevel = (level: JlptLevel) => {
    setSelectedGrammarLevels((prev) =>
      prev.includes(level)
        ? prev.filter((item) => item !== level)
        : [...prev, level]
    );
  };

  const levels =
    quizType === "grammar"
      ? GRAMMAR_LEVELS
      : quizType === "phrases"
        ? phraseLevels
        : config.levels;
  const selectedLevels =
    quizType === "grammar"
      ? selectedGrammarLevels
      : quizType === "phrases"
        ? selectedPhraseLevels
        : selectedWordLevels;
  const hasLevels = selectedLevels.length > 0;
  const levelsQuery = selectedLevels.join(",");

  const quizHref = hasLevels
    ? quizType === "grammar"
      ? `/ja/grammar/quiz?count=${selectedCount}&mode=mixed&levels=${levelsQuery}`
      : quizType === "phrases"
        ? `/${lang}/phrases/quiz?count=${selectedCount}&mode=mixed&levels=${levelsQuery}`
        : `/${lang}/quiz?count=${selectedCount}&mode=mixed&levels=${levelsQuery}`
    : "#";
  const wrongOnlyHref = hasLevels
    ? quizType === "grammar"
      ? `/ja/grammar/quiz?count=${selectedCount}&mode=wrong-only&levels=${levelsQuery}`
      : quizType === "phrases"
        ? `/${lang}/phrases/quiz?count=${selectedCount}&mode=wrong-only&levels=${levelsQuery}`
        : `/${lang}/quiz?count=${selectedCount}&mode=wrong-only&levels=${levelsQuery}`
    : "#";

  const activeWrongCount =
    quizType === "grammar"
      ? grammarWrongCount
      : quizType === "phrases"
        ? phraseWrongCount
        : wordWrongCount;
  const activeCompletion =
    quizType === "grammar"
      ? grammarCompletion
      : quizType === "phrases"
        ? phraseCompletion
        : wordCompletion;
  const activeOverall =
    quizType === "grammar"
      ? grammarOverall
      : quizType === "phrases"
        ? phraseOverall
        : wordOverall;
  const isLevelSelected = (level: Level | PhraseLevel) =>
    quizType === "grammar"
      ? selectedGrammarLevels.includes(level as JlptLevel)
      : quizType === "phrases"
      ? selectedPhraseLevels.includes(level as PhraseLevel)
      : selectedWordLevels.includes(level as Level);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-md space-y-10">
        <header className="space-y-3 text-center">
          <p className="text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              ← Languages
            </Link>
          </p>
          <h1 className="text-3xl font-light tracking-tight text-foreground">
            {config.homeTitle}
          </h1>
          <p className="text-sm text-muted-foreground">
            {quizType === "grammar"
              ? "JLPT grammar pattern fill-in quiz"
              : quizType === "phrases"
                ? "Phrases & idioms fill-in quiz"
                : config.framework}
          </p>
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => setQuizType("vocab")}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                  quizType === "vocab"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Words
              </button>
              <button
                type="button"
                onClick={() => setQuizType("phrases")}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                  quizType === "phrases"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Phrases
              </button>
              {hasGrammar ? (
                <button
                  type="button"
                  onClick={() => setQuizType("grammar")}
                  className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                    quizType === "grammar"
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Grammar
                </button>
              ) : null}
            </div>
          </div>
        </header>

        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <p className="text-sm text-muted-foreground">Bank completion</p>
            <p className="text-sm tabular-nums text-foreground">
              {activeOverall.mastered}/{activeOverall.total} · {activeOverall.percent}%
            </p>
          </div>
          <LevelCompletionList rows={activeCompletion} lang={lang} />
          <p className="text-xs text-muted-foreground">
            Only correct answers count. Mistakes and review words do not.
          </p>
        </section>

        <section className="space-y-4">
          <p className="text-sm text-muted-foreground">Questions per round</p>
          <div className="flex gap-3">
            {QUIZ_COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setSelectedCount(count)}
                className={`flex-1 rounded-2xl border py-3 text-sm transition-colors ${
                  selectedCount === count
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-foreground hover:border-foreground/30"
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {quizType === "phrases" ? config.levelLabel : config.levelLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {levels.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() =>
                  quizType === "grammar"
                    ? toggleGrammarLevel(level as JlptLevel)
                    : quizType === "phrases"
                      ? togglePhraseLevel(level as PhraseLevel)
                      : toggleWordLevel(level as Level)
                }
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  isLevelSelected(level as Level | PhraseLevel)
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {formatLevelLabel(lang, level)}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          {hasLevels ? (
            <LinkButton
              href={quizHref}
              className="h-14 w-full rounded-2xl text-base font-normal"
            >
              {quizType === "grammar"
                ? "Start grammar quiz"
                : quizType === "phrases"
                  ? "Start phrase quiz"
                  : "Start quiz"}
            </LinkButton>
          ) : (
            <LinkButton
              href="#"
              aria-disabled
              className="h-14 w-full rounded-2xl text-base font-normal pointer-events-none opacity-50"
            >
              {quizType === "grammar"
                ? "Start grammar quiz"
                : quizType === "phrases"
                  ? "Start phrase quiz"
                  : "Start quiz"}
            </LinkButton>
          )}

          {activeWrongCount > 0 && hasLevels ? (
            <LinkButton
              href={wrongOnlyHref}
              variant="outline"
              className="h-14 w-full rounded-2xl text-base font-normal"
            >
              Review mistakes
              <Badge variant="secondary" className="ml-2 rounded-full">
                {activeWrongCount}
              </Badge>
            </LinkButton>
          ) : (
            <LinkButton
              href="#"
              variant="outline"
              aria-disabled
              className="h-14 w-full rounded-2xl text-base font-normal pointer-events-none opacity-50"
            >
              Review mistakes
            </LinkButton>
          )}

          <LinkButton
            href={
              quizType === "grammar"
                ? "/ja/grammar/stats"
                : quizType === "phrases"
                  ? `/${lang}/phrases/stats`
                  : `/${lang}/stats`
            }
            variant="ghost"
            className="h-12 w-full rounded-2xl text-base font-normal text-muted-foreground"
          >
            {quizType === "grammar"
              ? "View grammar stats"
              : quizType === "phrases"
                ? "View phrase stats"
                : "View stats"}
          </LinkButton>
        </section>
      </div>
    </div>
  );
}
