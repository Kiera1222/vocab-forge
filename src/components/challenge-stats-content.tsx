"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LevelCompletionList } from "@/components/level-completion";
import { getLanguage } from "@/lib/languages";
import {
  clearChallengeStats,
  clearChallengeWrongAnswers,
  getChallengeCompletion,
  getChallengeOverall,
  getChallengeStats,
  getChallengeWrongAnswers,
} from "@/lib/challenge-storage";
import {
  CHALLENGE_CATEGORY_LABELS,
  isChallengeCategory,
  type ChallengeCategory,
  type ChallengeCompletion,
} from "@/types/challenge";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-light tabular-nums">{value}</p>
    </div>
  );
}

export function ChallengeStatsContent() {
  const searchParams = useSearchParams();
  const language = getLanguage("ja")!;
  const category = useMemo((): ChallengeCategory => {
    const value = searchParams.get("category") ?? "exam";
    return isChallengeCategory(value) ? value : "exam";
  }, [searchParams]);
  const [stats, setStats] = useState(() => getChallengeStats(category));
  const [wrongCount, setWrongCount] = useState(0);
  const [completion, setCompletion] = useState<ChallengeCompletion[]>([]);
  const [overall, setOverall] = useState({
    mastered: 0,
    total: 0,
    percent: 0,
  });

  const refresh = () => {
    setStats(getChallengeStats(category));
    setWrongCount(getChallengeWrongAnswers(category).length);
    setCompletion(getChallengeCompletion(category));
    setOverall(getChallengeOverall(category));
  };

  useEffect(refresh, [category]);

  const accuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  return (
    <div className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-md space-y-10">
        <header className="space-y-4">
          <Link
            href="/ja"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to {language.name}
          </Link>
          <h1 className="text-2xl font-light">
            {CHALLENGE_CATEGORY_LABELS[category]} stats
          </h1>
        </header>

        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-sm text-muted-foreground">Bank completion</h2>
            <p className="text-sm tabular-nums">
              {overall.mastered}/{overall.total} · {overall.percent}%
            </p>
          </div>
          <LevelCompletionList rows={completion} lang="ja" />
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
              clearChallengeWrongAnswers(category);
              refresh();
            }}
          >
            Clear mistakes
          </Button>
          <Button
            variant="outline"
            className="flex-1 rounded-2xl"
            onClick={() => {
              clearChallengeStats(category);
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
