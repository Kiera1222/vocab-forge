"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LevelCompletionList } from "@/components/level-completion";
import { getWordById, getLevelsForLanguage } from "@/data/vocabulary";
import { formatWord } from "@/lib/format-word";
import { getLanguage } from "@/lib/languages";
import { formatLevelLabel } from "@/lib/levels";
import {
  clearStats,
  clearWrongAnswers,
  getCompletionByLevel,
  getOverallCompletion,
  getStats,
  getWrongAnswers,
} from "@/lib/storage";
import type {
  LanguageCode,
  Level,
  LevelCompletion,
  WrongAnswerEntry,
} from "@/types/vocabulary";

export function StatsContent({ lang }: { lang: LanguageCode }) {
  const language = getLanguage(lang)!;
  const levels = getLevelsForLanguage(lang);
  const [stats, setStats] = useState(() => getStats(lang));
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswerEntry[]>([]);
  const [completion, setCompletion] = useState<LevelCompletion[]>([]);
  const [overall, setOverall] = useState({ mastered: 0, total: 0, percent: 0 });

  useEffect(() => {
    setStats(getStats(lang));
    setWrongAnswers(getWrongAnswers(lang));
    setCompletion(getCompletionByLevel(lang));
    setOverall(getOverallCompletion(lang));
  }, [lang]);

  const accuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  const handleClearWrong = () => {
    clearWrongAnswers(lang);
    setWrongAnswers([]);
    setCompletion(getCompletionByLevel(lang));
    setOverall(getOverallCompletion(lang));
  };

  const handleClearStats = () => {
    clearStats(lang);
    setStats(getStats(lang));
    setCompletion(getCompletionByLevel(lang));
    setOverall(getOverallCompletion(lang));
  };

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
          <h1 className="text-2xl font-light">Stats</h1>
        </header>

        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-sm text-muted-foreground">Bank completion</h2>
            <p className="text-sm tabular-nums">
              {overall.mastered}/{overall.total} · {overall.percent}%
            </p>
          </div>
          <LevelCompletionList rows={completion} lang={lang} />
          <p className="text-xs text-muted-foreground">
            Only correctly answered words count. Mistakes and review words do not.
          </p>
        </section>

        <section className="grid grid-cols-2 gap-4">
          <StatCard label="Questions answered" value={stats.totalAnswered} />
          <StatCard label="Session accuracy" value={`${accuracy}%`} />
          <StatCard label="Correct answers" value={stats.totalCorrect} />
          <StatCard label="Quizzes completed" value={stats.sessionsCompleted} />
        </section>

        <section className="space-y-4">
          <h2 className="text-sm text-muted-foreground">Session accuracy by level</h2>
          <div className="space-y-3">
            {levels.map((level) => (
              <LevelStatRow
                key={level}
                lang={lang}
                level={level}
                answered={stats.levelStats[level]?.answered ?? 0}
                correct={stats.levelStats[level]?.correct ?? 0}
              />
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm text-muted-foreground">
              Mistake bank ({wrongAnswers.length})
            </h2>
            {wrongAnswers.length > 0 && (
              <button
                type="button"
                onClick={handleClearWrong}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Clear mistakes
              </button>
            )}
          </div>
          {wrongAnswers.length === 0 ? (
            <p className="rounded-2xl border border-border p-6 text-center text-sm text-muted-foreground">
              No mistakes yet
            </p>
          ) : (
            <div className="space-y-2">
              {wrongAnswers.map((entry) => {
                const word = getWordById(lang, entry.wordId);
                if (!word) return null;
                return (
                  <div
                    key={entry.wordId}
                    className="flex items-center justify-between rounded-2xl border border-border px-5 py-4"
                  >
                    <div>
                      <p
                        className="font-medium"
                        dir={lang === "ar" ? "rtl" : undefined}
                        lang={lang === "ar" ? "ar" : undefined}
                      >
                        {formatWord(word, lang)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {word.english}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full font-normal">
                        {word.level}
                      </Badge>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {entry.consecutiveCorrect}/3 correct
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <Button
          variant="ghost"
          onClick={handleClearStats}
          className="w-full rounded-2xl text-muted-foreground"
        >
          Reset stats
        </Button>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border p-5 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-light tabular-nums">{value}</p>
    </div>
  );
}

function LevelStatRow({
  lang,
  level,
  answered,
  correct,
}: {
  lang: LanguageCode;
  level: Level;
  answered: number;
  correct: number;
}) {
  const rate = answered > 0 ? Math.round((correct / answered) * 100) : 0;

  return (
    <div className="flex items-center gap-4">
      <Badge
        variant="outline"
        className="min-w-10 justify-center rounded-full px-2 font-normal"
      >
        {formatLevelLabel(lang, level)}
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
        {answered > 0 ? `${rate}%` : "—"}
      </span>
    </div>
  );
}
