import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { JsonLd } from "@/components/JsonLd"
import { Mdx } from "@/components/mdx/Mdx"
import { Reveal } from "@/components/motion/Reveal"
import { Link, redirect } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { formatDate } from "@/lib/blog-utils"
import { getEntryLocales, getSlugs } from "@/lib/content"
import { getLearnPage, getLearnPages } from "@/lib/learn"
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getSlugs("learn", locale).map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const page = getLearnPage(slug, locale)
  if (!page) return {}
  return pageMetadata({
    locale,
    path: `/learn/${slug}`,
    title: page.seoTitle || page.title,
    description: page.description,
    locales: getEntryLocales("learn", slug),
    image: `/og/${locale}/learn/${slug}.png`,
    article: { publishedTime: page.publishedAt, modifiedTime: page.updatedAt || page.publishedAt, tags: page.keywords },
  })
}

export default async function LearnArticlePage({ params }: Props) {
  const { locale, slug } = await params
  const page = getLearnPage(slug, locale)

  if (!page) {
    // Not translated yet: show the language it exists in rather than a 404.
    const [other] = getEntryLocales("learn", slug)
    if (!other) notFound()
    return redirect({ href: `/learn/${slug}`, locale: other })
  }

  const t = await getTranslations({ locale, namespace: "learn" })
  const tBlog = await getTranslations({ locale, namespace: "blog" })
  const more = getLearnPages(locale).filter((other) => other.slug !== slug)
  const date = page.updatedAt || page.publishedAt

  return (
    <Reveal variant="fade">
      <JsonLd
        data={articleJsonLd({
          type: "TechArticle",
          locale,
          path: `/learn/${slug}`,
          title: page.title,
          description: page.description,
          image: `/og/${locale}/learn/${slug}.png`,
          publishedAt: page.publishedAt,
          updatedAt: page.updatedAt,
          keywords: page.keywords,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t("back"), path: "/learn" },
          { name: page.title, path: `/learn/${slug}` },
        ])}
      />
      {page.faq.length > 0 && <JsonLd data={faqJsonLd(page.faq)} />}

      <div className="min-h-screen bg-background">
        <div className="layout-section border-b border-border">
          <div className="layout-container py-4 pt-[var(--page-content-pt)]">
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              {t("back")}
            </Link>
          </div>
        </div>

        <article className="layout-section py-10">
          <div className="layout-container">
            <h1 className="ui-heading-1 mb-4">{page.title}</h1>
            <p className="mb-4 text-lg leading-relaxed text-muted-foreground">{page.description}</p>
            <p className="mb-8 border-b border-border pb-8 text-sm text-muted-foreground">
              Mustafa Hasırcıoğlu · <time dateTime={date}>{tBlog("updated", { date: formatDate(date, "long", locale) })}</time> ·{" "}
              {tBlog("minutesRead", { count: page.readingTime })}
            </p>

            <Mdx source={page.body} />

            {page.faq.length > 0 && (
              <section>
                <h2 className="mt-8 mb-4 border-b border-border pb-2 text-2xl font-semibold tracking-tight text-foreground">
                  {t("faq")}
                </h2>
                {page.faq.map((item) => (
                  <div key={item.question} className="mb-6">
                    <h3 className="mb-2 text-lg font-semibold text-foreground">{item.question}</h3>
                    <p className="text-[15px] leading-relaxed text-muted-foreground">{item.answer}</p>
                  </div>
                ))}
              </section>
            )}
          </div>
        </article>

        {more.length > 0 && (
          <section className="layout-section border-t border-border py-12">
            <div className="layout-container">
              <h2 className="ui-heading-2 mb-6">{t("more")}</h2>
              <ul className="space-y-3">
                {more.map((other) => (
                  <li key={other.slug}>
                    <Link href={`/learn/${other.slug}`} className="font-medium text-primary hover:underline">{other.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </Reveal>
  )
}
