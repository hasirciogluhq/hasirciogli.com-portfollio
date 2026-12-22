import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { ArrowLeft, Tag } from "lucide-react"
import { TagPill } from "@/components/blog/TagPill"
import { Reveal } from "@/components/motion/Reveal"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { getAllPosts, getAllTags } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta.tags" })
  return pageMetadata({ locale, path: "/blog/tags", title: t("title"), description: t("description") })
}

export default async function TagsPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "tagsPage" })
  const tBlog = await getTranslations({ locale, namespace: "blog" })
  const tags = await getAllTags(locale)
  const posts = await getAllPosts(locale)

  const popularTags = tags.filter((tag) => tag.postCount >= 2)
  const stats = [
    [tags.length, t("totalTopics")],
    [popularTags.length, t("popularTopics")],
    [posts.length, t("totalArticles")],
  ]

  return (
    <Reveal variant="fade">
    <div className="min-h-screen bg-background">
      <section className="layout-section border-b border-border/60 bg-muted/25">
        <div className="layout-container pb-12 pt-[var(--page-content-pt)]">
          <Link
            href="/blog"
            className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {tBlog("backToBlog")}
          </Link>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-card text-primary">
              <Tag className="h-8 w-8" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="ui-heading-1">{t("title")}</h1>
              <p className="ui-body mt-2">{t("line", { count: tags.length })}</p>
            </div>
          </div>
        </div>
      </section>

      {popularTags.length > 0 && (
        <section className="layout-section border-b border-border py-12">
          <div className="layout-container">
            <div className="mb-8 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <h2 className="ui-kicker">{t("popular")}</h2>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="surface-card p-8">
              <div className="flex flex-wrap gap-3">
                {popularTags.map(({ title, slug, color, postCount }) => (
                  <TagPill key={slug} title={title} slug={slug} color={color} count={postCount} size="lg" showCount={true} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="layout-section py-12">
        <div className="layout-container">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <h2 className="ui-kicker">{t("all")}</h2>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tags.map((tag) => (
              <Link key={tag.slug} href={`/blog/tag/${tag.slug}`} className="group block">
                <div className="surface-card h-full p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="ui-heading-3 mb-2 transition-colors duration-200 group-hover:text-primary">
                        {tag.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {tBlog("articles", { count: tag.postCount })}
                        </span>
                        {tag.featured && (
                          <span className="rounded border border-primary/25 bg-primary/10 px-2 py-0.5 text-xs text-primary">
                            {t("featured")}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="h-3 w-3 shrink-0 rounded-full bg-primary/40 ring-2 ring-primary/20" aria-hidden />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {tags.length === 0 && (
            <div className="py-20 text-center">
              <div className="surface-card mx-auto inline-flex max-w-md flex-col items-center gap-4 p-12">
                <div className="text-6xl" aria-hidden>🏷️</div>
                <h3 className="ui-heading-3">{t("emptyTitle")}</h3>
                <p className="ui-body">{t("emptyLine")}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="layout-section border-t border-border py-12">
        <div className="layout-container">
          <div className="surface-card p-8">
            <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-3">
              {stats.map(([value, label]) => (
                <div key={label}>
                  <div className="mb-2 text-3xl font-bold text-foreground">{value}</div>
                  <div className="text-sm text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
    </Reveal>
  )
}
