"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Badge } from "@/components/ui/badge";
import { LevelCompletionList } from "@/components/level-completion";
import { getLanguage } from "@/lib/languages";
import { formatLevelLabel } from "@/lib/levels";
import {
  getCompletionByLevel,
  getOverallCompletion,
  getWrongAnswers,
} from "@/lib/storage";
import { QUIZ_COUNTS } from "@/lib/quiz";
import type { LanguageCode, Level, LevelCompletion } from "@/types/vocabulary";

export function HomeContent({ lang }: { lang: LanguageCode }) {
  const config = getLanguage(lang)!;
  const levels = config.levels;
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [selectedLevels, setSelectedLevels] = useState<Level[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [completion, setCompletion] = useState<LevelCompletion[]>([]);
  const [overall, setOverall] = useState({ mastered: 0, total: 0, percent: 0 });

  useEffect(() => {
    setWrongCount(getWrongAnswers(lang).length);
    setCompletion(getCompletionByLevel(lang));
    setOverall(getOverallCompletion(lang));
  }, [lang]);

  const toggleLevel = (level: Level) => {
    setSelectedLevels((prev) =>
      prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level]
    );
  };

  const hasLevels = selectedLevels.length > 0;
  const levelsQuery = selectedLevels.join(",");
  const quizHref = hasLevels
    ? `/${lang}/quiz?count=${selectedCount}&mode=mixed&levels=${levelsQuery}`
    : "#";
  const wrongOnlyHref = hasLevels
    ? `/${lang}/quiz?count=${selectedCount}&mode=wrong-only&levels=${levelsQuery}`
    : "#";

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
          <p className="text-sm text-muted-foreground">{config.framework}</p>
        </header>

        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <p className="text-sm text-muted-foreground">Bank completion</p>
            <p className="text-sm tabular-nums text-foreground">
              {overall.mastered}/{overall.total} · {overall.percent}%
            </p>
          </div>
          <LevelCompletionList rows={completion} lang={lang} />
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
          <p className="text-sm text-muted-foreground">{config.levelLabel}</p>
          <div className="flex flex-wrap gap-2">
            {levels.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => toggleLevel(level)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  selectedLevels.includes(level)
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
              Start quiz
            </LinkButton>
          ) : (
            <LinkButton
              href="#"
              aria-disabled
              className="h-14 w-full rounded-2xl text-base font-normal pointer-events-none opacity-50"
            >
              Start quiz
            </LinkButton>
          )}

          {wrongCount > 0 && hasLevels ? (
            <LinkButton
              href={wrongOnlyHref}
              variant="outline"
              className="h-14 w-full rounded-2xl text-base font-normal"
            >
              Review mistakes
              <Badge variant="secondary" className="ml-2 rounded-full">
                {wrongCount}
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
            href={`/${lang}/stats`}
            variant="ghost"
            className="h-12 w-full rounded-2xl text-base font-normal text-muted-foreground"
          >
            View stats
          </LinkButton>
        </section>
      </div>
    </div>
  );
}
