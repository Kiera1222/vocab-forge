import { Suspense } from "react";
import { ChallengeStatsContent } from "@/components/challenge-stats-content";

export default function JapaneseChallengeStatsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <ChallengeStatsContent />
    </Suspense>
  );
}
