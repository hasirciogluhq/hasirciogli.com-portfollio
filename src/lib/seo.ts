import type { Metadata, MetadataRoute } from "next"
import { ogLocales, routing, type Locale } from "@/i18n/routing"
import { PROFILES, SITE_NAME, SITE_URL } from "@/lib/site"

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

/** Public URL of a page in a locale: ("tr", "/about") -> https://…/tr/about */
export function absoluteUrl(locale: Locale, path: string): string {
  return `${SITE_URL}/${locale}${path === "/" ? "" : path}`
}

/** hreflang map, or undefined when the page exists in one language only. */
function languageAlternates(path: string, locales: readonly Locale[]) {
  if (locales.length < 2) return undefined
  const languages: Record<string, string> = {}
  for (const locale of locales) languages[locale] = absoluteUrl(locale, path)
  // The URL without a language picks one for the visitor, which is what x-default means.
  languages["x-default"] = `${SITE_URL}${path}`
  return languages
}

type PageMetadataInput = {
  locale: Locale
  /** Path without locale prefix */
  path: string
  title: string
  description: string
  /** Locales this page really exists in */
  locales?: readonly Locale[]
  /** Use the title as is, without the "| Mustafa Hasırcıoğlu" suffix */
  absoluteTitle?: boolean
  /** Social card path; defaults to the locale card */
  image?: string
  noindex?: boolean
  article?: { publishedTime: string; modifiedTime?: string; tags?: string[] }
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
  locales = routing.locales,
  absoluteTitle = false,
  image = `/og/${locale}.png`,
  noindex = false,
  article,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(locale, path)
  const images = [{ url: image, width: 1200, height: 630, alt: title }]
  const shared = {
    title,
    description,
    url,
    siteName: SITE_NAME,
    locale: ogLocales[locale],
    alternateLocale: locales.filter((other) => other !== locale).map((other) => ogLocales[other]),
    images,
  }

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path, locales),
      types: {
        "application/rss+xml": `/rss/${locale}.xml`,
        "text/plain": [{ url: `/${locale}/llms.txt`, title: "llms.txt: full plain-text profile for AI agents" }],
      },
    },
    openGraph: article
      ? { ...shared, type: "article", authors: [absoluteUrl(locale, "/about")], ...article }
      : { ...shared, type: "website" },
    twitter: { card: "summary_large_image", creator: "@hasirciogluhq", title, description, images },
    robots: noindex ? { index: false, follow: true } : undefined,
  }
}

/** One sitemap row per language version, each listing all its alternates. */
export function sitemapEntries(
  path: string,
  options: { locales?: readonly Locale[]; lastModified?: string } = {},
): MetadataRoute.Sitemap {
  const locales = options.locales ?? routing.locales
  const languages = languageAlternates(path, locales)
  return locales.map((locale) => ({
    url: absoluteUrl(locale, path),
    ...(options.lastModified ? { lastModified: new Date(options.lastModified) } : {}),
    ...(languages ? { alternates: { languages } } : {}),
  }))
}

/* Structured data */

export function siteJsonLd(locale: Locale, jobTitle: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: SITE_NAME,
        alternateName: ["Mustafa Hasircioglu", "hasirciogluhq"],
        url: SITE_URL,
        image: `${SITE_URL}/mustafa-hasircioglu__.webp`,
        jobTitle,
        description,
        address: { "@type": "PostalAddress", addressLocality: "İzmir", addressCountry: "TR" },
        knowsAbout: ["Go", "Kubernetes", "PostgreSQL", "Distributed systems", "Payment systems", "Cloud infrastructure"],
        knowsLanguage: ["tr", "en"],
        sameAs: Object.values(PROFILES),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: absoluteUrl(locale, "/"),
        inLanguage: locale,
        publisher: { "@id": PERSON_ID },
      },
    ],
  }
}

export function profileJsonLd(locale: Locale, path: string, name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name,
    url: absoluteUrl(locale, path),
    inLanguage: locale,
    mainEntity: { "@id": PERSON_ID },
  }
}

export function articleJsonLd(input: {
  type: "BlogPosting" | "TechArticle"
  locale: Locale
  path: string
  title: string
  description: string
  image: string
  publishedAt: string
  updatedAt?: string
  keywords?: string[]
}) {
  const url = absoluteUrl(input.locale, input.path)
  return {
    "@context": "https://schema.org",
    "@type": input.type,
    "@id": `${url}#article`,
    headline: input.title,
    description: input.description,
    image: `${SITE_URL}${input.image}`,
    url,
    mainEntityOfPage: url,
    datePublished: input.publishedAt,
    dateModified: input.updatedAt || input.publishedAt,
    inLanguage: input.locale,
    keywords: input.keywords?.join(", "),
    author: { "@type": "Person", "@id": PERSON_ID, name: SITE_NAME, url: absoluteUrl(input.locale, "/about") },
    publisher: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
  }
}

export function breadcrumbJsonLd(locale: Locale, items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(locale, item.path),
    })),
  }
}

export type Faq = { question: string; answer: string }

/** Only use for questions that are visible on the page. */
export function faqJsonLd(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }
}
