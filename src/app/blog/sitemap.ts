import type { MetadataRoute } from "next"
import { routing } from "@/i18n/routing"
import { getAllAuthors, getAllTags, getPostBySlug, getTagLocales, MIN_POSTS_FOR_INDEXED_TAG } from "@/lib/blog"
import { getEntryLocales, getSlugs } from "@/lib/content"
import { sitemapEntries } from "@/lib/seo"

/** Blog-only URLs: index, posts, tags and authors. Other pages are in /sitemap.xml. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []
  let newest = ""

  const postSlugs = new Set(routing.locales.flatMap((locale) => getSlugs("posts", locale)))
  for (const slug of postSlugs) {
    const locales = getEntryLocales("posts", slug)
    if (locales.length === 0) continue
    const post = (await getPostBySlug(slug, locales[0]))!
    const lastModified = post.updatedAt || post.publishedAt
    if (lastModified > newest) newest = lastModified
    entries.push(...sitemapEntries(`/blog/${slug}`, { locales, lastModified }))
  }

  const tagSlugs = new Set<string>()
  for (const locale of routing.locales) {
    for (const tag of await getAllTags(locale)) tagSlugs.add(tag.slug)
  }
  for (const slug of tagSlugs) {
    const locales = await getTagLocales(slug, MIN_POSTS_FOR_INDEXED_TAG)
    entries.push(...sitemapEntries(`/blog/tag/${slug}`, { locales }))
  }

  for (const author of await getAllAuthors(routing.defaultLocale)) {
    entries.push(...sitemapEntries(`/blog/author/${author.slug}`))
  }

  return [
    ...sitemapEntries("/blog", newest ? { lastModified: newest } : {}),
    ...sitemapEntries("/blog/tags"),
    ...entries,
  ]
}
