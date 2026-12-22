import type { MetadataRoute } from "next"
import { routing } from "@/i18n/routing"
import { getEntryLocales, getSlugs } from "@/lib/content"
import { getLearnPage } from "@/lib/learn"
import { sitemapEntries } from "@/lib/seo"

/**
 * Site-wide sitemap: fixed pages and learn pages. Blog URLs are in /blog/sitemap.xml.
 * lastModified is only set where a real date is known.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const learnSlugs = new Set(routing.locales.flatMap((locale) => getSlugs("learn", locale)))

  return [
    ...["/", "/about", "/projects", "/case-studies", "/contact", "/learn"].flatMap((path) => sitemapEntries(path)),
    ...sitemapEntries("/mustafa-hasircioglu-kimdir", { locales: ["tr"] }),
    ...[...learnSlugs].flatMap((slug) => {
      const locales = getEntryLocales("learn", slug)
      if (locales.length === 0) return []
      const page = getLearnPage(slug, locales[0])!
      return sitemapEntries(`/learn/${slug}`, { locales, lastModified: page.updatedAt || page.publishedAt })
    }),
  ]
}
