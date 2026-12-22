import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import Image from "next/image"
import { Link2, Github, Linkedin, Twitter } from "lucide-react"
import { BlogCard } from "@/components/blog/BlogCard"
import { Reveal } from "@/components/motion/Reveal"
import { Link } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { getAllAuthors, getAllPosts, getAuthorBySlug } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateStaticParams() {
  const authors = await getAllAuthors(routing.defaultLocale)
  return routing.locales.flatMap((locale) => authors.map(({ slug }) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const author = await getAuthorBySlug(slug, locale)
  if (!author) return {}
  const t = await getTranslations({ locale, namespace: "meta.author" })
  return pageMetadata({
    locale,
    path: `/blog/author/${slug}`,
    title: t("title", { name: author.title }),
    description: author.bio,
    absoluteTitle: true,
  })
}

const linkClass =
  "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors duration-200 hover:bg-muted"

export default async function AuthorPage({ params }: Props) {
  const { locale, slug } = await params
  const author = await getAuthorBySlug(slug, locale)

  if (!author) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: "authorPage" })
  const tBlog = await getTranslations({ locale, namespace: "blog" })
  const allPosts = await getAllPosts(locale)

  const stats = [
    [allPosts.length, t("articles")],
    [allPosts.reduce((acc, post) => acc + post.readingTime, 0), t("minutes")],
    [allPosts.filter((p) => p.featured).length, t("featuredCount")],
    [new Set(allPosts.flatMap((p) => p.tags.map((tag) => tag.slug))).size, t("topics")],
  ]

  return (
    <Reveal variant="left">
    <div className="min-h-screen bg-background">
      <section className="layout-section border-b border-border/60 bg-muted/25">
        <div className="layout-container pb-12 pt-[var(--page-content-pt)]">
          <Link
            href="/blog"
            className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            ← {tBlog("backToBlog")}
          </Link>

          <div className="flex flex-col items-start gap-8 md:flex-row">
            <div className="shrink-0">
              <div className="relative">
                <Image
                  src={author.avatar}
                  alt={author.title}
                  width={200}
                  height={200}
                  className="rounded-xl border border-border object-cover"
                  priority
                />
                {author.featured && (
                  <div className="absolute -bottom-3 -right-3">
                    <div className="rounded-md border border-border bg-card px-3 py-1.5 shadow-sm">
                      <span className="text-xs font-semibold text-foreground">{t("featured")}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="ui-heading-1 mb-3">{author.title}</h1>
              <p className="mb-6 text-lg text-muted-foreground">{author.role}</p>
              <p className="ui-body mb-8 text-base">{author.bio}</p>

              <div className="flex flex-wrap gap-3">
                {author.website && (
                  <a href={author.website} className={linkClass}>
                    <Link2 className="h-4 w-4" />
                    <span>{t("website")}</span>
                  </a>
                )}
                {author.github && (
                  <a href={`https://github.com/${author.github}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {author.linkedin && (
                  <a href={`https://linkedin.com/in/${author.linkedin}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {author.twitter && (
                  <a href={`https://twitter.com/${author.twitter}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Twitter className="h-4 w-4" />
                    <span>Twitter</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map(([value, label]) => (
              <div key={label} className="surface-card p-6 text-center">
                <div className="mb-1 text-3xl font-bold text-foreground">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="layout-section py-16">
        <div className="layout-container">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="ui-heading-2">{t("by", { name: author.title })}</h2>
            <div className="text-sm text-muted-foreground">
              {tBlog("articles", { count: allPosts.length })}
            </div>
          </div>

          {allPosts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {allPosts.map((post) => (
                <BlogCard key={post.id} post={post} variant="grid" />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <div className="surface-card mx-auto inline-flex max-w-md flex-col items-center gap-4 p-12">
                <div className="text-6xl" aria-hidden>✍️</div>
                <h3 className="ui-heading-3">{t("emptyTitle")}</h3>
                <p className="ui-body">{t("emptyLine", { name: author.title })}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="layout-section border-t border-border py-16">
        <div className="layout-container max-w-4xl text-center">
          <div className="surface-card p-10">
            <h2 className="ui-heading-2 mb-4">{t("ctaTitle")}</h2>
            <p className="ui-body mx-auto mb-8 max-w-2xl">
              {t("ctaLine")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-opacity duration-200 hover:opacity-90"
              >
                {t("contact")}
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-8 py-3 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted"
              >
                {t("browse")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
    </Reveal>
  )
}
