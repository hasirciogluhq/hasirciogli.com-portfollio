import en from "../../messages/en.json"
import ru from "../../messages/ru.json"
import tr from "../../messages/tr.json"
import { routing, type Locale } from "@/i18n/routing"
import { SITE_URL } from "@/lib/site"
import { calculateReadingTime } from "./blog-utils"
import { getSlugs, readEntry } from "./content"

/**
 * Blog queries. Posts are MDX files in content/posts/<locale>/<slug>.mdx
 */

export interface TagRef {
  title: string
  slug: string
  color: string
}

export interface AuthorData {
  title: string
  slug: string
  avatar: string
  role: string
  bio: string
  website?: string
  github?: string
  linkedin?: string
  twitter?: string
  featured: boolean
  postCount?: number
}

export interface BlogPostMeta {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage: string
  publishedAt: string
  updatedAt?: string
  readingTime: number
  status: "draft" | "published" | "archived"
  featured: boolean
  tags: TagRef[]
  primaryTag?: TagRef
  author: AuthorData
}

export interface BlogPostFull extends BlogPostMeta {
  body: string
  seoTitle?: string
  seoDescription?: string
}

export interface TagData extends TagRef {
  featured: boolean
  postCount: number
}

const messages = { en, tr, ru }

function getAuthor(locale: Locale): AuthorData {
  return {
    title: "Mustafa Hasırcıoğlu",
    slug: "mustafa-hasircioglu",
    avatar: "/star-logo.jpg",
    role: messages[locale].author.role,
    bio: messages[locale].author.bio,
    website: SITE_URL,
    github: "hasirciogluhq",
    linkedin: "hasircioglu",
    twitter: "hasirciogluhq",
    featured: true,
  }
}

// Tag colors mapping
const tagColors: Record<string, string> = {
  infrastructure: "blue",
  product: "green",
  design: "purple",
  business: "orange",
  career: "pink",
  technology: "cyan",
  // Hsrcpay related tags
  hsrcpay: "rose",
  "payment-infrastructure": "sky",
  "gateway-lifecycle": "emerald",
  fintech: "lime",
  "event-driven": "fuchsia",
  // API and development tags
  api: "zinc",
  "payment-systems": "indigo",
  "developer-experience": "yellow",
  "rest-api": "stone",
  security: "red",
  webhooks: "amber",
  "e-commerce": "green",
  backend: "violet",
  "payment-gateway": "cyan",
  // Philosophy and craftsmanship tags
  philosophy: "teal",
  "clean-code": "slate",
  architecture: "blue",
  craftsmanship: "emerald",
  "software-engineering": "indigo",
}

/** Tag label from messages/<locale>.json ("tags"), or the slug made readable. */
function tagTitle(slug: string, locale: Locale): string {
  const label = (messages[locale].tags as Record<string, string>)[slug]
  return label ?? (slug.charAt(0).toUpperCase() + slug.slice(1)).replace(/-/g, " ")
}

function getPost(slug: string, locale: Locale): BlogPostFull | null {
  const entry = readEntry("posts", locale, slug)
  if (!entry) return null
  const { data, body } = entry

  const tags: TagRef[] = (data.tags || []).map((tag: string) => {
    const tagSlug = tag.toLowerCase()
    return { title: tagTitle(tagSlug, locale), slug: tagSlug, color: tagColors[tagSlug] || "blue" }
  })

  return {
    id: slug,
    slug,
    title: data.title || "",
    excerpt: data.excerpt || "",
    coverImage: data.coverImage || "",
    publishedAt: data.publishedAt,
    updatedAt: data.updatedAt,
    readingTime: calculateReadingTime(body),
    status: data.status || "published",
    featured: data.featured || false,
    tags,
    primaryTag: tags[0],
    author: getAuthor(locale),
    body,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  }
}

/** All published posts of a language, newest first. */
export async function getAllPosts(
  locale: Locale,
  options: { limit?: number; tag?: string } = {},
): Promise<BlogPostMeta[]> {
  const posts = getSlugs("posts", locale)
    .map((slug) => getPost(slug, locale))
    .filter((post): post is BlogPostFull => post !== null && post.status === "published")
    .filter((post) => !options.tag || post.tags.some((tag) => tag.slug === options.tag))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    // The body is only needed on the post page; do not ship it to client components.
    .map(({ body: _body, ...meta }) => meta)

  return options.limit ? posts.slice(0, options.limit) : posts
}

export async function getPostBySlug(slug: string, locale: Locale): Promise<BlogPostFull | null> {
  const post = getPost(slug, locale)
  return post?.status === "published" ? post : null
}

/** Other posts, those sharing the most tags first. */
export async function getRelatedPosts(slug: string, locale: Locale, limit = 3): Promise<BlogPostMeta[]> {
  const posts = await getAllPosts(locale)
  const current = posts.find((post) => post.slug === slug)
  if (!current) return []

  const score = (post: BlogPostMeta) =>
    post.tags.filter((tag) => current.tags.some((other) => other.slug === tag.slug)).length

  return posts
    .filter((post) => post.slug !== slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit)
}

export async function getAllTags(locale: Locale): Promise<TagData[]> {
  const tags = new Map<string, TagData>()
  for (const post of await getAllPosts(locale)) {
    for (const tag of post.tags) {
      const existing = tags.get(tag.slug)
      if (existing) existing.postCount += 1
      else
        tags.set(tag.slug, {
          ...tag,
          featured: ["infrastructure", "product", "design"].includes(tag.slug),
          postCount: 1,
        })
    }
  }
  return Array.from(tags.values()).sort((a, b) => b.postCount - a.postCount)
}

export async function getTagBySlug(slug: string, locale: Locale): Promise<TagData | null> {
  return (await getAllTags(locale)).find((tag) => tag.slug === slug) ?? null
}

/** Languages in which a tag has at least `min` posts. */
export async function getTagLocales(slug: string, min = 1): Promise<Locale[]> {
  const found: Locale[] = []
  for (const locale of routing.locales) {
    const tag = await getTagBySlug(slug, locale)
    if (tag && tag.postCount >= min) found.push(locale)
  }
  return found
}

/** Tag pages with a single post repeat that post; they stay out of the index. */
export const MIN_POSTS_FOR_INDEXED_TAG = 2

export async function getAllAuthors(locale: Locale): Promise<AuthorData[]> {
  return [{ ...getAuthor(locale), postCount: (await getAllPosts(locale)).length }]
}

export async function getAuthorBySlug(slug: string, locale: Locale): Promise<AuthorData | null> {
  return (await getAllAuthors(locale)).find((author) => author.slug === slug) ?? null
}

export { calculateReadingTime, formatDate } from "./blog-utils"
