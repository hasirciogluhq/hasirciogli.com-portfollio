import { getTranslations } from "next-intl/server"
import { routing } from "@/i18n/routing"
import { getAllPosts } from "@/lib/blog"
import { absoluteUrl } from "@/lib/seo"
import { SITE_NAME, SITE_URL } from "@/lib/site"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ file: `${locale}.xml` }))
}

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const locale = routing.locales.find((item) => `${item}.xml` === file)
  if (!locale) return new Response("Not found", { status: 404 })

  const t = await getTranslations({ locale, namespace: "meta.blog" })
  const posts = await getAllPosts(locale)
  const items = posts.map((post) => {
    const url = absoluteUrl(locale, `/blog/${post.slug}`)
    return `<item>
<title>${escapeXml(post.title)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
<description>${escapeXml(post.excerpt)}</description>
</item>`
  })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(`${SITE_NAME} · ${t("title")}`)}</title>
<link>${absoluteUrl(locale, "/blog")}</link>
<atom:link href="${SITE_URL}/rss/${locale}.xml" rel="self" type="application/rss+xml"/>
<description>${escapeXml(t("description"))}</description>
<language>${locale}</language>
${items.join("\n")}
</channel>
</rss>`

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
