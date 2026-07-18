import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PhrasesQuizContent } from "@/components/phrases-quiz-content";
import { LANGUAGE_CODES, getLanguage, isLanguageCode } from "@/lib/languages";

export function generateStaticParams() {
  return LANGUAGE_CODES.map((lang) => ({ lang }));
}

export default async function LanguagePhrasesQuizPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLanguageCode(lang) || !getLanguage(lang)?.available) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <PhrasesQuizContent lang={lang} />
    </Suspense>
  );
}
