"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LevelCompletionList } from "@/components/level-completion";
import { getLanguage } from "@/lib/languages";
import {
  clearGrammarStats,
  clearGrammarWrongAnswers,
  getGrammarCompletion,
  getGrammarOverall,
  getGrammarStats,
  getGrammarWrongAnswers,
} from "@/lib/grammar-storage";
import type { GrammarCompletion } from "@/types/grammar";
import type { LanguageCode } from "@/types/vocabulary";

export function GrammarStatsContent({ lang }: { lang: LanguageCode }) {
  const language = getLanguage(lang)!;
  const [stats, setStats] = useState(() => getGrammarStats(lang));
  const [wrongCount, setWrongCount] = useState(0);
  const [completion, setCompletion] = useState<GrammarCompletion[]>([]);
  const [overall, setOverall] = useState({
    mastered: 0,
    total: 0,
    percent: 0,
  });

  const refresh = () => {
    setStats(getGrammarStats(lang));
    setWrongCount(getGrammarWrongAnswers(lang).length);
    setCompletion(getGrammarCompletion(lang));
    setOverall(getGrammarOverall(lang));
  };

  useEffect(refresh, []);

  const accuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  return (
    <div className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-md space-y-10">
        <header className="space-y-4">
          <Link
            href={`/${lang}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to {language.name}
          </Link>
          <h1 className="text-2xl font-light">Grammar stats</h1>
        </header>

        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-sm text-muted-foreground">Bank completion</h2>
            <p className="text-sm tabular-nums">
              {overall.mastered}/{overall.total} · {overall.percent}%
            </p>
          </div>
          <LevelCompletionList rows={completion} lang={lang} />
        </section>

        <section className="grid grid-cols-2 gap-4">
          <Stat label="Questions answered" value={stats.totalAnswered} />
          <Stat label="Accuracy" value={`${accuracy}%`} />
          <Stat label="Correct answers" value={stats.totalCorrect} />
          <Stat label="Mistakes" value={wrongCount} />
        </section>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1 rounded-2xl"
            onClick={() => {
              clearGrammarWrongAnswers(lang);
              refresh();
            }}
          >
            Clear mistakes
          </Button>
          <Button
            variant="outline"
            className="flex-1 rounded-2xl"
            onClick={() => {
              clearGrammarStats(lang);
              refresh();
            }}
          >
            Reset stats
          </Button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="space-y-1 rounded-2xl border border-border p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-light tabular-nums">{value}</p>
    </div>
  );
}
