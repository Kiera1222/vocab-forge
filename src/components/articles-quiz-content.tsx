"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { Progress } from "@/components/ui/progress";
import { LevelCompletionList } from "@/components/level-completion";
import { getLanguage } from "@/lib/languages";
import {
  generateArticleQuiz,
  parseArticleQuizConfig,
} from "@/lib/articles-quiz";
import { paginatePassage } from "@/lib/articles-pages";
import {
  getArticleCompletion,
  getArticleOverall,
  incrementArticleSessions,
  recordArticleAnswer,
  updateArticleStats,
} from "@/lib/articles-storage";
import type {
  ArticleCompletion,
  ArticleQuestion,
  ArticleSet,
} from "@/types/articles";
import type { LanguageCode } from "@/types/vocabulary";

type Phase = "answering" | "review" | "finished";

export function ArticlesQuizContent({ lang }: { lang: LanguageCode }) {
  const searchParams = useSearchParams();
  const language = getLanguage(lang)!;
  const config = useMemo(
    () => parseArticleQuizConfig(searchParams, lang),
    [lang, searchParams]
  );
  const [articles, setArticles] = useState<ArticleSet[]>([]);
  const [index, setIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<Phase>("answering");
  const [showTranslation, setShowTranslation] = useState(false);
  const [passagePage, setPassagePage] = useState(0);
  const [translationPage, setTranslationPage] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [ready, setReady] = useState(false);
  const [completion, setCompletion] = useState<ArticleCompletion[]>([]);
  const [overall, setOverall] = useState({
    mastered: 0,
    total: 0,
    percent: 0,
  });

  const refresh = useCallback(() => {
    const levels = config.levels.length ? config.levels : undefined;
    setCompletion(getArticleCompletion(lang, levels));
    setOverall(getArticleOverall(lang, levels));
  }, [config.levels, lang]);

  const startRound = useCallback(() => {
    setArticles(generateArticleQuiz(config));
    setIndex(0);
    setSelections({});
    setPhase("answering");
    setShowTranslation(false);
    setPassagePage(0);
    setTranslationPage(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    refresh();
    setReady(true);
  }, [config, refresh]);

  useEffect(() => {
    startRound();
  }, [startRound]);

  const current = articles[index];
  const passagePages = useMemo(
    () => (current ? paginatePassage(current.passage) : [""]),
    [current]
  );
  const translationPages = useMemo(
    () =>
      current?.passageEnglish ? paginatePassage(current.passageEnglish) : [],
    [current]
  );

  useEffect(() => {
    setPassagePage(0);
    setTranslationPage(0);
  }, [index, current?.key]);

  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progress =
    articles.length > 0
      ? ((index + (phase === "review" || phase === "finished" ? 1 : 0)) /
          articles.length) *
        100
      : 0;

  const allAnswered =
    current != null &&
    current.questions.every((question) => selections[question.item.id] != null);

  const safePassagePage = Math.min(
    passagePage,
    Math.max(0, passagePages.length - 1)
  );
  const safeTranslationPage = Math.min(
    translationPage,
    Math.max(0, translationPages.length - 1)
  );
  const multiPage = passagePages.length > 1;
  const multiTranslationPage = translationPages.length > 1;

  const goPassagePage = useCallback(
    (delta: number) => {
      setPassagePage((page) => {
        const next = page + delta;
        return Math.max(0, Math.min(passagePages.length - 1, next));
      });
    },
    [passagePages.length]
  );

  const goTranslationPage = useCallback(
    (delta: number) => {
      setTranslationPage((page) => {
        const next = page + delta;
        return Math.max(0, Math.min(translationPages.length - 1, next));
      });
    },
    [translationPages.length]
  );

  useEffect(() => {
    if (!multiPage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight" && safePassagePage < passagePages.length - 1) {
        event.preventDefault();
        goPassagePage(1);
      } else if (event.key === "ArrowLeft" && safePassagePage > 0) {
        event.preventDefault();
        goPassagePage(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goPassagePage, multiPage, passagePages.length, safePassagePage]);

  const selectOption = useCallback(
    (question: ArticleQuestion, optionIndex: number) => {
      if (phase !== "answering") return;
      setSelections((prev) => ({
        ...prev,
        [question.item.id]: optionIndex,
      }));
    },
    [phase]
  );

  const submitArticle = useCallback(() => {
    if (!current || !allAnswered || phase !== "answering") return;
    let roundCorrect = 0;
    for (const question of current.questions) {
      const selected = selections[question.item.id];
      const isCorrect = selected === question.correctIndex;
      if (isCorrect) roundCorrect += 1;
      recordArticleAnswer(lang, question.item.id, isCorrect);
      updateArticleStats(lang, isCorrect, question.item.level);
    }
    setCorrectCount((count) => count + roundCorrect);
    setAnsweredCount((count) => count + current.questions.length);
    setShowTranslation(false);
    setPhase("review");
    refresh();
  }, [allAnswered, current, lang, phase, refresh, selections]);

  const nextArticle = useCallback(() => {
    if (index + 1 >= articles.length) {
      incrementArticleSessions(lang);
      setPhase("finished");
      return;
    }
    setIndex((value) => value + 1);
    setSelections({});
    setShowTranslation(false);
    setPassagePage(0);
    setTranslationPage(0);
    setPhase("answering");
  }, [articles.length, index, lang]);

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (!current && phase !== "finished") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <p className="text-muted-foreground">
          {config.levels.length === 0
            ? `Please select at least one ${language.levelLabel}`
            : config.mode === "wrong-only"
              ? "No article mistakes to review yet"
              : "No article questions available"}
        </p>
        <LinkButton href={`/${lang}`} variant="outline" className="rounded-2xl">
          Back to {language.name}
        </LinkButton>
      </div>
    );
  }

  if (phase === "finished") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-full space-y-8 text-center sm:max-w-[50%]">
          <h1 className="text-3xl font-light">Round complete</h1>
          <p className="text-5xl font-light tabular-nums">{accuracy}%</p>
          <p className="text-muted-foreground">
            {correctCount} / {answeredCount} correct
          </p>
          <LevelCompletionList rows={completion} lang={lang} />
          <div className="flex flex-col gap-3">
            <Button
              onClick={startRound}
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

  const reviewing = phase === "review";

  return (
    <div className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-8 sm:max-w-[50%]">
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/${lang}`}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ← {language.name}
            </Link>
            <Badge variant="outline" className="rounded-full font-normal">
              Article {index + 1} / {articles.length}
            </Badge>
            <div className="text-right text-sm text-muted-foreground">
              <div>
                Accuracy <span className="text-foreground">{accuracy}%</span>
              </div>
              <div>
                Completion{" "}
                <span className="text-foreground">{overall.percent}%</span>
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-1.5" />
          <LevelCompletionList rows={completion} compact lang={lang} />
        </header>

        <main className="space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-xs text-muted-foreground">{current.source}</p>
            <h2 className="text-xl font-light tracking-tight">{current.title}</h2>
            <Badge variant="outline" className="rounded-full font-normal">
              {current.level}
            </Badge>
            {reviewing ? (
              <Badge variant="secondary" className="rounded-full font-normal">
                Answer review
              </Badge>
            ) : null}
          </div>

          <div className="space-y-3">
            {multiPage ? (
              <div className="flex items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-10 shrink-0 rounded-full"
                  onClick={() => goPassagePage(-1)}
                  disabled={safePassagePage <= 0}
                  aria-label="Previous passage page"
                >
                  <ChevronLeft className="size-5" />
                </Button>
                <p className="text-sm tabular-nums text-muted-foreground">
                  Page {safePassagePage + 1} / {passagePages.length}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-10 shrink-0 rounded-full"
                  onClick={() => goPassagePage(1)}
                  disabled={safePassagePage >= passagePages.length - 1}
                  aria-label="Next passage page"
                >
                  <ChevronRight className="size-5" />
                </Button>
              </div>
            ) : null}

            <div
              lang={lang}
              dir={lang === "ar" ? "rtl" : undefined}
              className="rounded-2xl border border-border bg-muted/20 p-5 text-left text-base leading-relaxed whitespace-pre-wrap"
            >
              {passagePages[safePassagePage]}
            </div>

            {multiPage ? (
              <p className="text-center text-xs text-muted-foreground">
                Use ← → keys or arrows to turn pages
              </p>
            ) : null}
          </div>

          {reviewing ? (
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full rounded-2xl"
                onClick={() => setShowTranslation((value) => !value)}
                disabled={!current.passageEnglish}
              >
                {showTranslation
                  ? "Hide English translation"
                  : "Show English translation"}
              </Button>
              {showTranslation && current.passageEnglish ? (
                <div className="space-y-3">
                  {multiTranslationPage ? (
                    <div className="flex items-center justify-between gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-10 shrink-0 rounded-full"
                        onClick={() => goTranslationPage(-1)}
                        disabled={safeTranslationPage <= 0}
                        aria-label="Previous translation page"
                      >
                        <ChevronLeft className="size-5" />
                      </Button>
                      <p className="text-sm tabular-nums text-muted-foreground">
                        Page {safeTranslationPage + 1} /{" "}
                        {translationPages.length}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-10 shrink-0 rounded-full"
                        onClick={() => goTranslationPage(1)}
                        disabled={
                          safeTranslationPage >= translationPages.length - 1
                        }
                        aria-label="Next translation page"
                      >
                        <ChevronRight className="size-5" />
                      </Button>
                    </div>
                  ) : null}
                  <div className="rounded-2xl border border-border bg-card p-5 text-left text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {translationPages[safeTranslationPage]}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-8">
            {current.questions.map((question, questionIndex) => {
              const selected = selections[question.item.id];
              return (
                <div key={question.item.id} className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Question {questionIndex + 1} of {current.questions.length}
                    </p>
                    <p className="text-lg font-light">{question.item.question}</p>
                    {question.item.english ? (
                      <p className="text-sm text-muted-foreground">
                        {question.item.english}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-3">
                    {question.options.map((option, optionIndex) => {
                      const isCorrect = optionIndex === question.correctIndex;
                      const isSelected = selected === optionIndex;
                      let classes =
                        "w-full rounded-2xl border px-6 py-4 text-left text-base transition-colors ";
                      if (!reviewing) {
                        classes += isSelected
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card hover:border-foreground/30";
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
                          key={`${question.item.id}-${option}-${optionIndex}`}
                          type="button"
                          disabled={reviewing}
                          onClick={() => selectOption(question, optionIndex)}
                          className={classes}
                          lang={lang}
                          dir={lang === "ar" ? "rtl" : undefined}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {reviewing ? (
          <Button
            onClick={nextArticle}
            className="h-14 w-full rounded-2xl text-base font-normal"
          >
            {index + 1 >= articles.length ? "See results" : "Next article"}
          </Button>
        ) : (
          <Button
            onClick={submitArticle}
            disabled={!allAnswered}
            className="h-14 w-full rounded-2xl text-base font-normal disabled:pointer-events-none disabled:opacity-50"
          >
            Submit answers
          </Button>
        )}
      </div>
    </div>
  );
}
