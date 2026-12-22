import { ImageResponse } from "next/og"
import { getTranslations } from "next-intl/server"
import { routing, type Locale } from "@/i18n/routing"
import { getAllPosts, getPostBySlug } from "@/lib/blog"
import { getLearnPage, getLearnPages } from "@/lib/learn"
import { SITE_NAME, SITE_URL } from "@/lib/site"

/**
 * Social cards (1200x630), built once at build time:
 *   /og/en.png                 default card of a language
 *   /og/en/blog/<slug>.png     blog post
 *   /og/en/learn/<slug>.png    learn page
 */
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const params: Array<{ path: string[] }> = []
  for (const locale of routing.locales) {
    params.push({ path: [`${locale}.png`] })
    for (const post of await getAllPosts(locale)) params.push({ path: [locale, "blog", `${post.slug}.png`] })
    for (const page of getLearnPages(locale)) params.push({ path: [locale, "learn", `${page.slug}.png`] })
  }
  return params
}

async function cardText(path: string[]): Promise<{ kicker: string; title: string } | null> {
  const parts = path.map((part) => part.replace(/\.png$/, ""))
  const locale = routing.locales.find((item) => item === parts[0]) as Locale | undefined
  if (!locale) return null
  const t = await getTranslations({ locale, namespace: "meta" })

  if (parts.length === 1) return { kicker: t("home.cardKicker"), title: t("home.cardTitle") }
  const [, section, slug] = parts
  const entry =
    section === "blog" ? await getPostBySlug(slug, locale) : section === "learn" ? getLearnPage(slug, locale) : null
  return entry ? { kicker: t(section === "blog" ? "blog.title" : "learn.title"), title: entry.title } : null
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const card = await cardText((await params).path)
  if (!card) return new Response("Not found", { status: 404 })

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#14110d",
          color: "#f3ece0",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#c9a26a" }}>{card.kicker}</div>
        <div style={{ display: "flex", fontSize: card.title.length > 60 ? 60 : 76, lineHeight: 1.1 }}>{card.title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#b8ad9b" }}>
          <span>{SITE_NAME}</span>
          <span>{new URL(SITE_URL).host}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
