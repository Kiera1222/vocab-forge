"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getLanguageOverallCompletion } from "@/lib/language-completion";
import { LANGUAGES } from "@/lib/languages";
import type { LanguageCode } from "@/types/vocabulary";

type CompletionMap = Record<
  LanguageCode,
  { mastered: number; total: number; percent: number }
>;

function emptyCompletion(): CompletionMap {
  return Object.fromEntries(
    LANGUAGES.map((l) => [l.code, { mastered: 0, total: 0, percent: 0 }])
  ) as CompletionMap;
}

export function LandingContent() {
  const [completion, setCompletion] = useState<CompletionMap>(emptyCompletion);

  useEffect(() => {
    const next = emptyCompletion();
    for (const language of LANGUAGES) {
      if (language.available) {
        next[language.code] = getLanguageOverallCompletion(language.code);
      }
    }
    setCompletion(next);
  }, []);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--landing-wash)" }}
      />

      <main className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-16 sm:py-20">
        <header className="space-y-4 text-center sm:text-left">
          <p className="font-[family-name:var(--font-geist-mono)] text-xs tracking-[0.28em] uppercase text-[oklch(0.42_0.05_145)]">
            Vocab Forge
          </p>
          <h1 className="font-[family-name:var(--font-geist-sans)] text-5xl font-light leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            Vocab Forge
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">
            Drill exam vocabulary by language. Choose a course and practice by
            CEFR, JLPT, TOPIK, ALPT, LatinCert, or TORFL level.
          </p>
        </header>

        <section className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {LANGUAGES.map((language) => {
            const overall = completion[language.code];
            const href = language.available ? `/${language.code}` : "#";

            return (
              <Link
                key={language.code}
                href={href}
                aria-disabled={!language.available}
                className={`group flex aspect-square flex-col justify-between border p-4 transition-colors sm:p-5 ${
                  language.available
                    ? "border-border/80 bg-card/80 hover:border-foreground/30"
                    : "pointer-events-none border-dashed border-border bg-card/40 opacity-60"
                }`}
              >
                <div className="space-y-1">
                  <p className="text-lg tracking-tight text-foreground sm:text-xl">
                    {language.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language.native}
                  </p>
                  <p className="pt-1 text-xs text-muted-foreground">
                    {language.framework}
                  </p>
                </div>

                <div className="space-y-2">
                  {language.available ? (
                    <>
                      <div className="flex items-end justify-between gap-2">
                        <span className="text-xs text-muted-foreground">
                          Completed
                        </span>
                        <span className="text-2xl font-light tabular-nums tracking-tight text-foreground">
                          {overall.percent}%
                        </span>
                      </div>
                      <div className="h-1 overflow-hidden bg-muted">
                        <div
                          className="h-full bg-foreground/70 transition-[width] duration-500"
                          style={{ width: `${overall.percent}%` }}
                        />
                      </div>
                      <p className="text-[11px] tabular-nums text-muted-foreground">
                        {overall.mastered.toLocaleString()} /{" "}
                        {overall.total.toLocaleString()}
                      </p>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Coming soon
                    </span>
                  )}
                </div>
              </Link>
            );
          })}

          <a
            href="https://key-board-iota.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex aspect-square flex-col justify-between border-[3px] border-border bg-card/80 p-4 transition-colors hover:border-foreground/40 sm:p-5"
          >
            <div className="space-y-1">
              <p className="text-lg tracking-tight text-foreground sm:text-xl">
                Your Typing Trainer
              </p>
              <p className="pt-1 text-xs leading-snug text-muted-foreground">
                The hardest characters typing practice
              </p>
            </div>
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground group-hover:text-foreground">
                Open ↗
              </span>
            </div>
          </a>
        </section>
      </main>
    </div>
  );
}
