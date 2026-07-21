"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { Progress } from "@/components/ui/progress";
import { LevelCompletionList } from "@/components/level-completion";
import { getLanguage } from "@/lib/languages";
import {
  generateGrammarQuiz,
  parseGrammarQuizConfig,
} from "@/lib/grammar-quiz";
import {
  getGrammarCompletion,
  getGrammarOverall,
  incrementGrammarSessions,
  recordGrammarAnswer,
  updateGrammarStats,
} from "@/lib/grammar-storage";
import type {
  GrammarCompletion,
  GrammarQuestion,
} from "@/types/grammar";
import type { LanguageCode } from "@/types/vocabulary";

function renderSentence(sentence: string): ReactNode {
  const parts = sentence.split("___");
  return parts.map((part, index) => (
    <span key={index}>
      {part}
      {index < parts.length - 1 ? (
        <span className="mx-1 inline-block min-w-12 border-b-2 border-foreground/50">
          &nbsp;
        </span>
      ) : null}
    </span>
  ));
}

export function GrammarQuizContent({ lang }: { lang: LanguageCode }) {
  const searchParams = useSearchParams();
  const language = getLanguage(lang)!;
  const config = useMemo(
    () => parseGrammarQuizConfig(searchParams, lang),
    [lang, searchParams]
  );
  const [questions, setQuestions] = useState<GrammarQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [ready, setReady] = useState(false);
  const [completion, setCompletion] = useState<GrammarCompletion[]>([]);
  const [overall, setOverall] = useState({
    mastered: 0,
    total: 0,
    percent: 0,
  });

  const refresh = useCallback(() => {
    const levels = config.levels.length ? config.levels : undefined;
    setCompletion(getGrammarCompletion(lang, levels));
    setOverall(getGrammarOverall(lang, levels));
  }, [config.levels, lang]);

  useEffect(() => {
    setQuestions(generateGrammarQuiz(config));
    refresh();
    setReady(true);
  }, [config, refresh]);

  const current = questions[index];
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progress =
    questions.length > 0
      ? ((index + (answered ? 1 : 0)) / questions.length) * 100
      : 0;

  const selectAnswer = useCallback(
    (optionIndex: number) => {
      if (!current || answered) return;
      const isCorrect = optionIndex === current.correctIndex;
      setSelected(optionIndex);
      setAnswered(true);
      setAnsweredCount((count) => count + 1);
      if (isCorrect) setCorrectCount((count) => count + 1);
      recordGrammarAnswer(lang, current.item.id, isCorrect);
      updateGrammarStats(lang, isCorrect, current.item.level);
      refresh();
    },
    [answered, current, lang, refresh]
  );

  const next = useCallback(() => {
    if (index + 1 >= questions.length) {
      incrementGrammarSessions(lang);
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setAnswered(false);
  }, [index, lang, questions.length]);

  const retry = useCallback(() => {
    setQuestions(generateGrammarQuiz(config));
    setIndex(0);
    setSelected(null);
    setAnswered(false);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
    refresh();
  }, [config, refresh]);

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <p className="text-muted-foreground">
          {config.levels.length === 0
            ? `Please select at least one ${language.levelLabel}`
            : config.mode === "wrong-only"
              ? "No grammar mistakes to review yet"
              : "No grammar questions available"}
        </p>
        <LinkButton href={`/${lang}`} variant="outline" className="rounded-2xl">
          Back to {language.name}
        </LinkButton>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-md space-y-8 text-center">
          <h1 className="text-3xl font-light">Round complete</h1>
          <p className="text-5xl font-light tabular-nums">{accuracy}%</p>
          <p className="text-muted-foreground">
            {correctCount} / {answeredCount} correct
          </p>
          <LevelCompletionList rows={completion} lang={lang} />
          <div className="flex flex-col gap-3">
            <Button
              onClick={retry}
              className="h-14 rounded-2xl text-base font-normal"
            >
              Try again
            </Button>
            <LinkButton
              href={`/${lang}`}
              variant="outline"
              className="h-14 rounded-2xl text-base font-normal"
            >
              Back to {language.name}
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
              ← {language.name}
            </Link>
            <Badge variant="outline" className="rounded-full font-normal">
              {index + 1} / {questions.length}
            </Badge>
            <div className="text-right text-sm text-muted-foreground">
              <div>Accuracy <span className="text-foreground">{accuracy}%</span></div>
              <div>Completion <span className="text-foreground">{overall.percent}%</span></div>
            </div>
          </div>
          <Progress value={progress} className="h-1.5" />
          <LevelCompletionList rows={completion} compact lang={lang} />
        </header>

        <main className="space-y-8">
          <div className="space-y-4 text-center">
            <p
              lang={lang}
              dir={lang === "ar" ? "rtl" : undefined}
              className="text-2xl font-light leading-relaxed tracking-tight sm:text-3xl"
            >
              {renderSentence(current.item.sentence)}
            </p>
            <p className="text-sm text-foreground">{current.item.english}</p>
            <Badge variant="outline" className="rounded-full font-normal">
              {current.item.level}
            </Badge>
          </div>

          <div className="space-y-3">
            {current.options.map((option, optionIndex) => {
              const isCorrect = optionIndex === current.correctIndex;
              const isSelected = optionIndex === selected;
              let classes =
                "w-full rounded-2xl border px-6 py-4 text-left text-base transition-colors ";
              if (!answered) {
                classes += "border-border bg-card hover:border-foreground/30";
              } else if (isCorrect) {
                classes +=
                  "border-[color:var(--correct-border)] bg-[color:var(--correct-bg)] text-[color:var(--correct-fg)]";
              } else if (isSelected) {
                classes +=
                  "border-[color:var(--wrong-border)] bg-[color:var(--wrong-bg)] text-[color:var(--wrong-fg)]";
              } else {
                classes += "border-border bg-card text-muted-foreground";
              }
              return (
                <button
                  key={`${option}-${optionIndex}`}
                  type="button"
                  disabled={answered}
                  onClick={() => selectAnswer(optionIndex)}
                  className={classes}
                  lang={lang}
                  dir={lang === "ar" ? "rtl" : undefined}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {answered ? (
            <div className="space-y-2 rounded-2xl border border-border bg-muted/30 p-5 text-sm">
              <p className="text-muted-foreground">Grammar pattern</p>
              <p className="font-medium">{current.item.pattern}</p>
              <p>{current.item.meaning}</p>
            </div>
          ) : null}
        </main>

        {answered ? (
          <Button
            onClick={next}
            className="h-14 w-full rounded-2xl text-base font-normal"
          >
            {index + 1 >= questions.length ? "See results" : "Next"}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
