import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { routing, type Locale } from "@/i18n/routing"

/**
 * MDX collections, one folder per language: content/<collection>/<locale>/<slug>.mdx
 * The same filename in two locale folders means "the same page, translated".
 */
export type Collection = "posts" | "learn"

const contentRoot = path.join(process.cwd(), "content")

function collectionDir(collection: Collection, locale: Locale) {
  return path.join(contentRoot, collection, locale)
}

export function getSlugs(collection: Collection, locale: Locale): string[] {
  const dir = collectionDir(collection, locale)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""))
}

export function readEntry(collection: Collection, locale: Locale, slug: string) {
  // The slug comes from the URL: only accept names that are really in the folder.
  if (!getSlugs(collection, locale).includes(slug)) return null
  const { data, content } = matter(fs.readFileSync(path.join(collectionDir(collection, locale), `${slug}.mdx`), "utf8"))
  // The page renders the title as its only H1, so drop a leading "# Title" from the body.
  return { data, body: content.replace(/^\s*# .*\r?\n/, "") }
}

/** Languages a published entry exists in. */
export function getEntryLocales(collection: Collection, slug: string): Locale[] {
  return routing.locales.filter((locale) => {
    const entry = readEntry(collection, locale, slug)
    return entry !== null && (entry.data.status ?? "published") === "published"
  })
}
