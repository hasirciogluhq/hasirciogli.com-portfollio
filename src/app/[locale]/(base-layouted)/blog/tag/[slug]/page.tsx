import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { ArrowLeft, Tag } from "lucide-react"
import { BlogCard } from "@/components/blog/BlogCard"
import { TagPill } from "@/components/blog/TagPill"
import { NewsletterForm } from "@/components/NewsletterForm"
import { Reveal } from "@/components/motion/Reveal"
import { Link } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { getAllPosts, getAllTags, getTagBySlug, getTagLocales, MIN_POSTS_FOR_INDEXED_TAG } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateStaticParams() {
  const params = await Promise.all(
    routing.locales.map(async (locale) => (await getAllTags(locale)).map(({ slug }) => ({ locale, slug }))),
  )
  return params.flat()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const tag = await getTagBySlug(slug, locale)
  if (!tag) return {}
  const t = await getTranslations({ locale, namespace: "meta.tag" })
  return pageMetadata({
    locale,
    path: `/blog/tag/${slug}`,
    title: t("title", { tag: tag.title }),
    description: t("description", { tag: tag.title }),
    locales: await getTagLocales(slug),
    noindex: tag.postCount < MIN_POSTS_FOR_INDEXED_TAG,
  })
}

export default async function TagPage({ params }: Props) {
  const { locale, slug } = await params
  const tag = await getTagBySlug(slug, locale)

  if (!tag) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: "tagPage" })
  const tBlog = await getTranslations({ locale, namespace: "blog" })
  const posts = await getAllPosts(locale, { tag: slug })
  const allTags = await getAllTags(locale)
  const relatedTags = allTags.filter((other) => other.slug !== slug && other.featured).slice(0, 6)

  return (
    <Reveal variant="rise">
    <div className="min-h-screen bg-background">
      <section className="layout-section border-b border-border/60 bg-muted/25">
        <div className="layout-container pb-12 pt-[var(--page-content-pt)]">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              {tBlog("backToBlog")}
            </Link>
            <Link
              href="/blog/tags"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              <Tag className="h-4 w-4" />
              {t("allTags")}
            </Link>
          </div>
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-card text-primary">
              <Tag className="h-8 w-8" strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="ui-heading-1 mb-2">{tag.title}</h1>
              <p className="ui-body">
                {t("exploring", { tag: tag.title })} · {tBlog("articles", { count: tag.postCount })}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="layout-section py-12">
        <div className="layout-container">
          <h2 className="ui-heading-2 mb-8">{t("articles")}</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} variant="grid" />
            ))}
          </div>
        </div>
      </section>

      {relatedTags.length > 0 && (
        <section className="layout-section border-t border-border py-12">
          <div className="layout-container">
            <div className="mb-8 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <h2 className="ui-kicker">{t("related")}</h2>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="surface-card p-8">
              <div className="flex flex-wrap justify-center gap-3">
                {relatedTags.map(({ title, slug: relatedSlug, color, postCount }) => (
                  <TagPill key={relatedSlug} title={title} slug={relatedSlug} color={color} count={postCount} size="lg" showCount={true} />
                ))}
              </div>
              <div className="mt-6 text-center">
                <Link href="/blog/tags" className="text-sm font-medium text-primary transition-opacity duration-200 hover:opacity-80">
                  {t("viewAll")}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="layout-section border-t border-border py-16">
        <div className="layout-container max-w-4xl text-center">
          <div className="surface-card p-10">
            <h2 className="ui-heading-2 mb-4">{t("moreTitle", { tag: tag.title })}</h2>
            <p className="ui-body mx-auto mb-8 max-w-2xl">
              {t("moreLine", { tag: tag.title })}
            </p>
            <NewsletterForm source={`tag_${tag.slug}`} />
          </div>
        </div>
      </section>
    </div>
    </Reveal>
  )
}
