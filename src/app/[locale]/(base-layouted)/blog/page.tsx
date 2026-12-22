import type { Metadata } from "next"
import { ChevronRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Reveal } from "@/components/motion/Reveal"
import { revealDelay } from "@/components/motion/reveal-delay"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { formatDate, getAllPosts } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta.blog" })
  return pageMetadata({ locale, path: "/blog", title: t("title"), description: t("description") })
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "blog" })
  const tTags = await getTranslations({ locale, namespace: "tagPage" })
  const posts = await getAllPosts(locale)

  return (
    <section className="home-grid-cell">
      <Reveal variant="fade">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          {t("kicker")}
        </p>
        <h1
          className="mt-3 max-w-xl text-[2.15rem] font-light leading-[1.05] text-foreground sm:text-[2.6rem]"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {t("title")}
        </h1>
      </Reveal>

      <div className="mt-8 hidden grid-cols-[minmax(0,1.6fr)_8rem_4.5rem_minmax(8rem,0.7fr)_1.25rem] gap-x-4 pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)] md:grid" style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}>
        <span>{t("piece")}</span>
        <span>{t("when")}</span>
        <span>{t("read")}</span>
        <span>{t("author")}</span>
        <span className="sr-only">{t("open")}</span>
      </div>
      <ul>
        {posts.map((post, index) => (
          <li key={post.id} className="border-t border-[var(--border-color)]">
            <Reveal variant="rise" delay={revealDelay(index)}>
              <Link
                href={`/blog/${post.slug}`}
                className="group grid grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-x-4 py-3.5 md:grid-cols-[minmax(0,1.6fr)_8rem_4.5rem_minmax(8rem,0.7fr)_1.25rem]"
              >
                <span className="text-[1.05rem] font-medium leading-snug text-foreground" style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}>
                  {post.title}
                </span>
                <span className="hidden text-[14px] text-[var(--text-secondary)] md:inline" style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}>
                  {formatDate(post.publishedAt, "short", locale)}
                </span>
                <span className="text-[14px] italic text-[var(--text-secondary)]" style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}>
                  {t("minutes", { count: post.readingTime })}
                </span>
                <span className="hidden truncate text-[14px] text-[var(--text-secondary)] md:inline" style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}>
                  {post.author.title}
                </span>
                <ChevronRight className="h-4 w-4 justify-self-end text-[var(--link-primary)] opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100" strokeWidth={1.5} aria-hidden />
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link href="/blog/tags" className="text-[15px] italic text-[var(--link-primary)]" style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}>
          {tTags("allTags")}
        </Link>
      </p>
    </section>
  )
}
