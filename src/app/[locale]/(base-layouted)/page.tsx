import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { HeroSection } from "@/components/HeroSection"
import { BenefitsSection } from "@/components/BenefitsSection"
import { SkillsSection } from "@/components/SkillsSection"
import { ProcessSection } from "@/components/ProcessSection"
import { BlogHighlights } from "@/components/BlogHighlights"
import { TestimonialsSection } from "@/components/TestimonialsSection"
import { CTASection } from "@/components/CTASection"
import { BrassFieldLazy } from "@/components/home/BrassFieldLazy"
import type { Locale } from "@/i18n/routing"
import { getAllPosts } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta.home" })
  return pageMetadata({ locale, path: "/", title: t("title"), description: t("description"), absoluteTitle: true })
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  const posts = (await getAllPosts(locale)).map(({ slug, title, publishedAt, readingTime, author }) => ({
    slug,
    title,
    publishedAt,
    readingTime,
    author: author.title,
  }))

  return (
    <main className="contents">
      <BrassFieldLazy />
      <HeroSection />
      <BenefitsSection />
      <SkillsSection />
      <ProcessSection />
      <BlogHighlights posts={posts} />
      <TestimonialsSection />
      <CTASection />
    </main>
  )
}
