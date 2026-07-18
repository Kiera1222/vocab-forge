import { Suspense } from "react";
import { PhrasesQuizContent } from "@/components/phrases-quiz-content";

export default function GermanPhrasesQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <PhrasesQuizContent lang="de" />
    </Suspense>
  );
}
