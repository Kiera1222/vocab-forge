import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChallengeQuizContent } from "@/components/challenge-quiz-content";

export default function JapaneseChallengeQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <ChallengeQuizContent />
    </Suspense>
  );
}
