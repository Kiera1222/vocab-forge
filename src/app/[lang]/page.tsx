import { notFound } from "next/navigation";
import { HomeContent } from "@/components/home-content";
import { LANGUAGE_CODES, getLanguage, isLanguageCode } from "@/lib/languages";

export function generateStaticParams() {
  return LANGUAGE_CODES.map((lang) => ({ lang }));
}

export default async function LanguageHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLanguageCode(lang) || !getLanguage(lang)?.available) {
    notFound();
  }
  return <HomeContent lang={lang} />;
}
