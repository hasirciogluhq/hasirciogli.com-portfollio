import type { Locale } from "@/i18n/routing"
import { calculateReadingTime } from "./blog-utils"
import { getSlugs, readEntry } from "./content"
import type { Faq } from "./seo"

/** Evergreen pages, separate from the dated blog posts. Files: content/learn/<locale>/<slug>.mdx */
export interface LearnPage {
  slug: string
  title: string
  description: string
  seoTitle?: string
  publishedAt: string
  updatedAt?: string
  order: number
  keywords: string[]
  faq: Faq[]
  readingTime: number
  body: string
}

export function getLearnPage(slug: string, locale: Locale): LearnPage | null {
  const entry = readEntry("learn", locale, slug)
  if (!entry || (entry.data.status ?? "published") !== "published") return null
  const { data, body } = entry
  return {
    slug,
    title: data.title,
    description: data.description,
    seoTitle: data.seoTitle,
    publishedAt: data.publishedAt,
    updatedAt: data.updatedAt,
    order: data.order ?? 100,
    keywords: data.keywords ?? [],
    faq: data.faq ?? [],
    readingTime: calculateReadingTime(body),
    body,
  }
}

export function getLearnPages(locale: Locale): LearnPage[] {
  return getSlugs("learn", locale)
    .map((slug) => getLearnPage(slug, locale))
    .filter((page): page is LearnPage => page !== null)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, locale))
}
