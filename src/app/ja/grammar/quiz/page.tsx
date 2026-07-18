import { Suspense } from "react";
import { GrammarQuizContent } from "@/components/grammar-quiz-content";

export default function JapaneseGrammarQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <GrammarQuizContent />
    </Suspense>
  );
}
