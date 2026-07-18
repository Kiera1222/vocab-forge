"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LevelCompletionList } from "@/components/level-completion";
import {
  generatePhraseQuiz,
  parsePhraseQuizConfig,
} from "@/lib/phrases-quiz";
import {
  getPhraseCompletionByLevel,
  getPhraseOverallCompletion,
  incrementPhraseSessions,
  recordPhraseAnswer,
  updatePhraseStats,
} from "@/lib/phrases-storage";
import type {
  PhraseCompletion,
  PhraseQuizQuestion,
} from "@/types/phrases";
import type { LanguageCode } from "@/types/vocabulary";

type AnswerState = "idle" | "answered";

function renderSentence(sentenceDe: string): ReactNode {
  const parts = sentenceDe.split("___");
  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 && (
        <span className="mx-0.5 inline-block min-w-[2.5rem] border-b-2 border-foreground/50 px-1 text-center text-muted-foreground">
          &nbsp;
        </span>
      )}
    </span>
  ));
}

export function PhrasesQuizContent({ lang }: { lang: LanguageCode }) {
  const searchParams = useSearchParams();
  const config = useMemo(
    () => parsePhraseQuizConfig(searchParams, lang),
    [searchParams, lang]
  );

  const [questions, setQuestions] = useState<PhraseQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [completion, setCompletion] = useState<PhraseCompletion[]>([]);
  const [overall, setOverall] = useState({ mastered: 0, total: 0, percent: 0 });

  const refreshCompletion = useCallback(() => {
    const levels = config.levels.length > 0 ? config.levels : undefined;
    setCompletion(getPhraseCompletionByLevel(lang, levels));
    setOverall(getPhraseOverallCompletion(lang, levels));
  }, [config.levels, lang]);

  useEffect(() => {
    setQuestions(generatePhraseQuiz(config));
    setInitialized(true);
    refreshCompletion();
  }, [config, refreshCompletion]);

  const current = questions[currentIndex];
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progress =
    questions.length > 0
      ? ((currentIndex + (answerState === "answered" ? 1 : 0)) /
          questions.length) *
        100
      : 0;

  const handleSelect = useCallback(
    (index: number) => {
      if (answerState === "answered" || !current) return;
      const isCorrect = index === current.correctIndex;
      setSelectedIndex(index);
      setAnswerState("answered");
      setAnsweredCount((n) => n + 1);
      if (isCorrect) setCorrectCount((n) => n + 1);
      recordPhraseAnswer(lang, current.item.id, isCorrect);
      updatePhraseStats(lang, isCorrect, current.item.level);
      refreshCompletion();
    },
    [answerState, current, refreshCompletion, lang]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      incrementPhraseSessions(lang);
      setFinished(true);
      return;
    }
    setCurrentIndex((n) => n + 1);
    setSelectedIndex(null);
    setAnswerState("idle");
  }, [currentIndex, questions.length]);

  const handleRetry = useCallback(() => {
    setQuestions(generatePhraseQuiz(config));
    setCurrentIndex(0);
    setSelectedIndex(null);
    setAnswerState("idle");
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
    refreshCompletion();
  }, [config, refreshCompletion]);

  if (!initialized) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <p className="text-muted-foreground">
          {config.levels.length === 0
            ? "Please select at least one CEFR level"
            : config.mode === "wrong-only"
              ? "No mistakes to review yet"
              : "No questions available"}
        </p>
        <LinkButton href={`/${lang}`} variant="outline" className="rounded-2xl">
          Back to phrases
        </LinkButton>
      </div>
    );
  }

  if (finished) {
    const finalAccuracy =
      answeredCount > 0
        ? Math.round((correctCount / answeredCount) * 100)
        : 0;
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-md space-y-8 text-center">
          <h1 className="text-3xl font-light">Round complete</h1>
          <p className="text-5xl font-light tabular-nums">{finalAccuracy}%</p>
          <p className="text-muted-foreground">
            {correctCount} / {answeredCount} correct
          </p>
          <LevelCompletionList rows={completion} lang="de" />
          <div className="flex flex-col gap-3">
            <Button
              onClick={handleRetry}
              className="h-14 rounded-2xl text-base font-normal"
            >
              Try again
            </Button>
            <LinkButton
              href={`/${lang}`}
              variant="outline"
              className="h-14 rounded-2xl text-base font-normal"
            >
              Back to phrases
            </LinkButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8">
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/${lang}`}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ← Phrases
            </Link>
            <Badge variant="outline" className="rounded-full font-normal">
              {currentIndex + 1} / {questions.length}
            </Badge>
            <div className="text-right text-sm text-muted-foreground">
              <div>
                Accuracy{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {accuracy}%
                </span>
              </div>
              <div>
                Completion{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {overall.percent}%
                </span>
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-1.5" />
          <LevelCompletionList rows={completion} compact lang={lang} />
        </header>

        <main className="space-y-8">
          <div className="space-y-4 text-center">
            <p className="text-2xl font-light leading-snug tracking-tight sm:text-3xl">
              {renderSentence(current.item.sentenceDe)}
            </p>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>
                <span className="text-foreground">{current.item.english}</span>
              </p>
              {current.item.literal ? (
                <p className="text-xs">Literal: {current.item.literal}</p>
              ) : null}
            </div>
            <Badge variant="outline" className="rounded-full font-normal">
              {current.item.level}
            </Badge>
          </div>

          <div className="space-y-3">
            {current.options.map((option, index) => {
              const isSelected = selectedIndex === index;
              const isCorrect = index === current.correctIndex;
              const showResult = answerState === "answered";

              let buttonClass =
                "w-full rounded-2xl border px-6 py-4 text-left text-base transition-colors ";

              if (showResult) {
                if (isCorrect) {
                  buttonClass +=
                    "border-[color:var(--correct-border)] bg-[color:var(--correct-bg)] text-[color:var(--correct-fg)]";
                } else if (isSelected) {
                  buttonClass +=
                    "border-[color:var(--wrong-border)] bg-[color:var(--wrong-bg)] text-[color:var(--wrong-fg)]";
                } else {
                  buttonClass += "border-border bg-card text-muted-foreground";
                }
              } else {
                buttonClass +=
                  "border-border bg-card hover:border-foreground/30";
              }

              return (
                <button
                  key={`${option}-${index}`}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleSelect(index)}
                  className={buttonClass}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {answerState === "answered" && (
            <div className="space-y-2 rounded-2xl border border-border bg-muted/30 p-5 text-sm">
              <p className="text-muted-foreground">Phrase</p>
              <p className="font-medium">{current.item.phrase}</p>
              <p className="text-muted-foreground">
                Answer:{" "}
                <span className="text-foreground">
                  {current.options[current.correctIndex]}
                </span>
              </p>
            </div>
          )}
        </main>

        {answerState === "answered" && (
          <Button
            onClick={handleNext}
            className="h-14 w-full rounded-2xl text-base font-normal"
          >
            {currentIndex + 1 >= questions.length ? "See results" : "Next"}
          </Button>
        )}
      </div>
    </div>
  );
}
