"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LevelCompletionList } from "@/components/level-completion";
import { getPhraseById, getPhraseLevels } from "@/data/phrases";
import {
  clearPhraseStats,
  clearPhraseWrongAnswers,
  getPhraseCompletionByLevel,
  getPhraseOverallCompletion,
  getPhraseStats,
  getPhraseWrongAnswers,
} from "@/lib/phrases-storage";
import type { PhraseCompletion, PhraseWrongEntry } from "@/types/phrases";
import type { LanguageCode } from "@/types/vocabulary";

export function PhrasesStatsContent({ lang }: { lang: LanguageCode }) {
  const phraseLevels = getPhraseLevels(lang);
  const [stats, setStats] = useState(() => getPhraseStats(lang));
  const [wrongAnswers, setWrongAnswers] = useState<PhraseWrongEntry[]>([]);
  const [completion, setCompletion] = useState<PhraseCompletion[]>([]);
  const [overall, setOverall] = useState({ mastered: 0, total: 0, percent: 0 });

  useEffect(() => {
    setStats(getPhraseStats(lang));
    setWrongAnswers(getPhraseWrongAnswers(lang));
    setCompletion(getPhraseCompletionByLevel(lang));
    setOverall(getPhraseOverallCompletion(lang));
  }, [lang]);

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
            ← Back to phrases
          </Link>
          <h1 className="text-2xl font-light">Phrase stats</h1>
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
          <StatCard label="Questions answered" value={stats.totalAnswered} />
          <StatCard label="Session accuracy" value={`${accuracy}%`} />
          <StatCard label="Correct answers" value={stats.totalCorrect} />
          <StatCard label="Quizzes completed" value={stats.sessionsCompleted} />
        </section>

        <section className="space-y-4">
          <h2 className="text-sm text-muted-foreground">
            Session accuracy by level
          </h2>
          <div className="space-y-3">
            {phraseLevels.map((level) => {
              const row = stats.levelStats[level];
              const rate =
                row.answered > 0
                  ? Math.round((row.correct / row.answered) * 100)
                  : 0;
              return (
                <div key={level} className="flex items-center gap-4">
                  <Badge
                    variant="outline"
                    className="min-w-10 justify-center rounded-full px-2 font-normal"
                  >
                    {level}
                  </Badge>
                  <div className="flex-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-foreground/70"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                  <span className="w-16 text-right text-sm tabular-nums text-muted-foreground">
                    {row.answered > 0 ? `${rate}%` : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {wrongAnswers.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm text-muted-foreground">
                Mistake bank ({wrongAnswers.length})
              </h2>
              <Button
                variant="ghost"
                className="h-8 text-xs"
                onClick={() => {
                  clearPhraseWrongAnswers(lang);
                  setWrongAnswers([]);
                  setCompletion(getPhraseCompletionByLevel(lang));
                  setOverall(getPhraseOverallCompletion(lang));
                }}
              >
                Clear
              </Button>
            </div>
            <ul className="space-y-3">
              {wrongAnswers.slice(0, 40).map((entry) => {
                const item = getPhraseById(lang, entry.phraseId);
                if (!item) return null;
                return (
                  <li
                    key={entry.phraseId}
                    className="rounded-2xl border border-border px-4 py-3"
                  >
                    <p className="font-medium">{item.phrase}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.english}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <Button
          variant="outline"
          className="h-12 w-full rounded-2xl"
          onClick={() => {
            clearPhraseStats(lang);
            setStats(getPhraseStats(lang));
            setCompletion(getPhraseCompletionByLevel(lang));
            setOverall(getPhraseOverallCompletion(lang));
          }}
        >
          Reset phrase stats
        </Button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="space-y-1 rounded-2xl border border-border p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-light tabular-nums">{value}</p>
    </div>
  );
}
