import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: "meta.caseStudies" })
  return pageMetadata({ locale, path: "/case-studies", title: t("title"), description: t("description") })
}

export default function CaseStudiesLayout({ children }: { children: React.ReactNode }) {
  return children
}
