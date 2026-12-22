import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import Image from "next/image"
import { Calendar, Clock, ArrowLeft } from "lucide-react"
import { JsonLd } from "@/components/JsonLd"
import { BlogCard } from "@/components/blog/BlogCard"
import { ShareButton } from "@/components/blog/ShareButton"
import { TagPill } from "@/components/blog/TagPill"
import { Mdx } from "@/components/mdx/Mdx"
import { Reveal } from "@/components/motion/Reveal"
import { Link, redirect } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { formatDate, getPostBySlug, getRelatedPosts } from "@/lib/blog"
import { getEntryLocales, getSlugs } from "@/lib/content"
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getSlugs("posts", locale).map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const post = await getPostBySlug(slug, locale)
  if (!post) return {}

  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    // The layout adds the site name; some posts carry it in seoTitle too.
    title: (post.seoTitle || post.title).replace(/\s*\|\s*Mustafa Hasırcıoğlu\s*$/, ""),
    description: post.seoDescription || post.excerpt,
    locales: getEntryLocales("posts", slug),
    image: `/og/${locale}/blog/${slug}.png`,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      tags: post.tags.map((tag) => tag.title),
    },
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params
  const post = await getPostBySlug(slug, locale)

  if (!post) {
    // Not translated yet: show the language it exists in rather than a 404.
    const [other] = getEntryLocales("posts", slug)
    if (!other) notFound()
    return redirect({ href: `/blog/${slug}`, locale: other })
  }

  const t = await getTranslations({ locale, namespace: "blog" })
  const relatedPosts = await getRelatedPosts(post.slug, locale)
  const { github, linkedin, twitter } = post.author

  return (
    <Reveal variant="fade">
      <JsonLd
        data={articleJsonLd({
          type: "BlogPosting",
          locale,
          path: `/blog/${slug}`,
          title: post.title,
          description: post.seoDescription || post.excerpt,
          image: `/og/${locale}/blog/${slug}.png`,
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
          keywords: post.tags.map((tag) => tag.title),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t("back"), path: "/blog" },
          { name: post.title, path: `/blog/${slug}` },
        ])}
      />
      <div className="min-h-screen bg-background">
        <div className="layout-section border-b border-border">
          <div className="layout-container py-4 pt-[var(--page-content-pt)]">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              {t("back")}
            </Link>
          </div>
        </div>

        <article className="layout-section py-10">
          <div className="layout-container">
            <div className="mb-6 flex flex-wrap gap-2">
              {post.tags.slice(0, 4).map((tag, index) => (
                <TagPill key={tag.slug} {...tag} variant={index === 0 ? "filled" : "default"} size="md" />
              ))}
            </div>

            <h1 className="ui-heading-1 mb-4">
              {post.title}
            </h1>

            <p className="mb-8 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>

            <div className="mb-8 flex flex-wrap items-center gap-6 border-b border-border pb-8">
              <div className="flex items-center gap-3">
                <Image
                  src={post.author.avatar}
                  alt=""
                  width={44}
                  height={44}
                  className="aspect-square rounded-full object-cover"
                />
                <div>
                  <Link href={`/blog/author/${post.author.slug}`} className="font-medium text-foreground hover:underline">
                    {post.author.title}
                  </Link>
                  <div className="text-sm text-muted-foreground">{post.author.role}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" strokeWidth={1.5} />
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, "long", locale)}</time>
                </div>
                {post.updatedAt && post.updatedAt !== post.publishedAt && (
                  <time dateTime={post.updatedAt}>{t("updated", { date: formatDate(post.updatedAt, "long", locale) })}</time>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" strokeWidth={1.5} />
                  <span>{t("minutesRead", { count: post.readingTime })}</span>
                </div>
                <ShareButton title={post.title} excerpt={post.excerpt} />
              </div>
            </div>

            {post.coverImage && (
              <div className="relative mb-10 aspect-[2/1] w-full overflow-hidden rounded-lg border border-border md:h-[min(420px,50vh)]">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(max-width: 1200px) 100vw, 1200px"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            <div className="max-w-none">
              <Mdx source={post.body} />
            </div>

            <div className="mt-12">
              <div className="surface-card p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
                  <Image
                    src={post.author.avatar}
                    alt=""
                    width={72}
                    height={72}
                    className="shrink-0 rounded-lg object-cover"
                  />
                  <div>
                    <h2 className="mb-1 text-lg font-semibold text-foreground">{t("writtenBy", { name: post.author.title })}</h2>
                    <p className="mb-3 text-sm text-muted-foreground">{post.author.role}</p>
                    <div className="flex flex-wrap gap-3 text-sm">
                      {[
                        ["GitHub", github && `https://github.com/${github}`],
                        ["LinkedIn", linkedin && `https://linkedin.com/in/${linkedin}`],
                        ["Twitter", twitter && `https://twitter.com/${twitter}`],
                      ].map(([name, href]) =>
                        href ? (
                          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            {name}
                          </a>
                        ) : null,
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <section className="layout-section border-t border-border py-12">
            <div className="layout-container">
              <h2 className="ui-heading-2 mb-6">{t("related")}</h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((relatedPost) => (
                  <BlogCard key={relatedPost.slug} post={relatedPost} variant="grid" />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="layout-section border-t border-border py-12">
          <div className="layout-container flex justify-center">
            <div className="w-full max-w-md text-center">
              <div className="surface-card p-8">
                <h2 className="ui-heading-2 mb-2">{t("enjoyed")}</h2>
                <p className="mb-6 text-sm text-muted-foreground">
                  {t("enjoyedLine")}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    {t("contact")}
                  </Link>
                  <Link
                    href="/blog"
                    className="inline-flex items-center justify-center rounded-md border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t("allPosts")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Reveal>
  )
}
