import deArticles from "@/data/de/articles.json";
import frArticles from "@/data/fr/articles.json";
import esArticles from "@/data/es/articles.json";
import ptArticles from "@/data/pt/articles.json";
import itArticles from "@/data/it/articles.json";
import jaArticles from "@/data/ja/articles.json";
import koArticles from "@/data/ko/articles.json";
import arArticles from "@/data/ar/articles.json";
import laArticles from "@/data/la/articles.json";
import ruArticles from "@/data/ru/articles.json";
import { getLevelsForLanguage } from "@/lib/levels";
import type { ArticleItem } from "@/types/articles";
import type { LanguageCode, Level } from "@/types/vocabulary";

const BANKS: Record<LanguageCode, ArticleItem[]> = {
  de: deArticles as ArticleItem[],
  fr: frArticles as ArticleItem[],
  es: esArticles as ArticleItem[],
  pt: ptArticles as ArticleItem[],
  it: itArticles as ArticleItem[],
  ja: jaArticles as ArticleItem[],
  ko: koArticles as ArticleItem[],
  ar: arArticles as ArticleItem[],
  la: laArticles as ArticleItem[],
  ru: ruArticles as ArticleItem[],
};

export function getArticleLevels(lang: LanguageCode): Level[] {
  return getLevelsForLanguage(lang);
}

export function getArticles(lang: LanguageCode): ArticleItem[] {
  return BANKS[lang] ?? [];
}

export function getArticlesByLevels(
  lang: LanguageCode,
  levels: Level[]
): ArticleItem[] {
  return getArticles(lang).filter((item) => levels.includes(item.level));
}

export function getArticleById(
  lang: LanguageCode,
  id: string
): ArticleItem | undefined {
  return getArticles(lang).find((item) => item.id === id);
}
