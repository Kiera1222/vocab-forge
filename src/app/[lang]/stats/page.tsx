import { notFound } from "next/navigation";
import { StatsContent } from "@/components/stats-content";
import { LANGUAGE_CODES, getLanguage, isLanguageCode } from "@/lib/languages";

export function generateStaticParams() {
  return LANGUAGE_CODES.map((lang) => ({ lang }));
}

export default async function LanguageStatsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLanguageCode(lang) || !getLanguage(lang)?.available) {
    notFound();
  }
  return <StatsContent lang={lang} />;
}
