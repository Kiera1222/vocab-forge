"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LevelCompletionList } from "@/components/level-completion";
import { generateQuiz, parseQuizConfig } from "@/lib/quiz";
import { formatWord } from "@/lib/format-word";
import { getLanguage } from "@/lib/languages";
import {
  getCompletionByLevel,
  getOverallCompletion,
  incrementSessionsCompleted,
  recordAnswer,
  updateStats,
} from "@/lib/storage";
import type {
  LanguageCode,
  LevelCompletion,
  QuizQuestion,
} from "@/types/vocabulary";

type AnswerState = "idle" | "answered";

export function QuizContent({ lang }: { lang: LanguageCode }) {
  const language = getLanguage(lang)!;
  const searchParams = useSearchParams();
  const config = useMemo(
    () => parseQuizConfig(searchParams, lang),
    [searchParams, lang]
  );

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [completion, setCompletion] = useState<LevelCompletion[]>([]);
  const [overall, setOverall] = useState({ mastered: 0, total: 0, percent: 0 });

  const refreshCompletion = useCallback(() => {
    const levels = config.levels.length > 0 ? config.levels : undefined;
    setCompletion(getCompletionByLevel(lang, levels));
    setOverall(getOverallCompletion(lang, levels));
  }, [config.levels, lang]);

  useEffect(() => {
    const quiz = generateQuiz(lang, config);
    setQuestions(quiz);
    setInitialized(true);
    refreshCompletion();
  }, [config, lang, refreshCompletion]);

  const currentQuestion = questions[currentIndex];
  const accuracy =
    answeredCount > 0
      ? Math.round((correctCount / answeredCount) * 100)
      : 0;
  const progress =
    questions.length > 0
      ? ((currentIndex + (answerState === "answered" ? 1 : 0)) /
          questions.length) *
        100
      : 0;

  const handleSelect = useCallback(
    (index: number) => {
      if (answerState === "answered" || !currentQuestion) return;

      const isCorrect = index === currentQuestion.correctIndex;
      setSelectedIndex(index);
      setAnswerState("answered");
      setAnsweredCount((prev) => prev + 1);
      if (isCorrect) setCorrectCount((prev) => prev + 1);

      recordAnswer(lang, currentQuestion.word.id, isCorrect);
      updateStats(lang, isCorrect, currentQuestion.word.level);
      refreshCompletion();
    },
    [answerState, currentQuestion, lang, refreshCompletion]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      incrementSessionsCompleted(lang);
      setFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedIndex(null);
    setAnswerState("idle");
  }, [currentIndex, questions.length, lang]);

  const handleRetry = useCallback(() => {
    setQuestions(generateQuiz(lang, config));
    setCurrentIndex(0);
    setSelectedIndex(null);
    setAnswerState("idle");
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
    refreshCompletion();
  }, [config, lang, refreshCompletion]);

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
            ? `Please select at least one ${language.levelLabel.replace(/s$/, "")}`
            : config.mode === "wrong-only"
              ? "No mistakes to review yet"
              : "No questions available"}
        </p>
        <LinkButton href={`/${lang}`} variant="outline" className="rounded-2xl">
          Back to {language.name}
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
        <div className="w-full max-w-md space-y-10 text-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-light">Quiz complete</h2>
            <p className="text-muted-foreground">
              {correctCount} of {answeredCount} correct
            </p>
          </div>
          <p className="text-5xl font-light tabular-nums">{finalAccuracy}%</p>

          <div className="space-y-3 text-left">
            <div className="flex items-end justify-between">
              <p className="text-sm text-muted-foreground">Bank completion</p>
              <p className="text-sm tabular-nums">
                {overall.mastered}/{overall.total} · {overall.percent}%
              </p>
            </div>
            <LevelCompletionList rows={completion} lang={lang} />
          </div>

          <div className="flex flex-col gap-3">
            <LinkButton
              className="h-14 rounded-2xl text-base font-normal"
              href={`/${lang}`}
            >
              Back to {language.name}
            </LinkButton>
            <Button
              variant="outline"
              onClick={handleRetry}
              className="h-14 rounded-2xl text-base font-normal"
            >
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-6 py-10">
      <div className="mx-auto w-full max-w-md flex-1 space-y-10">
        <header className="space-y-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <Link href={`/${lang}`} className="hover:text-foreground">
              ← Back
            </Link>
            <span className="tabular-nums">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>
          <Progress value={progress} className="h-1" />
          <div className="flex items-center justify-between gap-4">
            <Badge variant="outline" className="rounded-full font-normal">
              {currentQuestion.word.level}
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
          <LevelCompletionList rows={completion} compact lang={lang} />
        </header>

        <main className="space-y-12">
          <div className="py-8 text-center">
            <p
              className="text-4xl font-light tracking-tight"
              dir={lang === "ar" ? "rtl" : undefined}
              lang={lang === "ar" ? "ar" : undefined}
            >
              {formatWord(currentQuestion.word, lang)}
            </p>
          </div>

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedIndex === index;
              const isCorrect = index === currentQuestion.correctIndex;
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
                  buttonClass +=
                    "border-border bg-card text-muted-foreground";
                }
              } else {
                buttonClass +=
                  "border-border bg-card hover:border-foreground/30";
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleSelect(index)}
                  className={buttonClass}
                >
                  {option.english}
                </button>
              );
            })}
          </div>

          {answerState === "answered" && (
            <div className="space-y-4 rounded-2xl border border-border bg-muted/30 p-6">
              <p className="text-sm text-muted-foreground">Answer key</p>
              <div className="space-y-2">
                {currentQuestion.options.map((option) => (
                  <div
                    key={option.id}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span
                      className="text-muted-foreground"
                      dir={lang === "ar" ? "rtl" : undefined}
                    >
                      {formatWord(option, lang)}
                    </span>
                    <span className="text-right">{option.english}</span>
                  </div>
                ))}
              </div>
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
