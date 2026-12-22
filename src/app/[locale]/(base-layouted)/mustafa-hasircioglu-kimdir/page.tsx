import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { JsonLd } from "@/components/JsonLd"
import { PageShell } from "@/components/layout/PageShell"
import { SectionBlock } from "@/components/layout/SectionBlock"
import { Reveal } from "@/components/motion/Reveal"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { pageMetadata, profileJsonLd } from "@/lib/seo"

const PATH = "/mustafa-hasircioglu-kimdir"

type Props = { params: Promise<{ locale: Locale }> }

/** Turkish only; next.config.ts redirects the other URLs here. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (locale !== "tr") notFound()
  const t = await getTranslations({ locale, namespace: "meta.biography" })
  return pageMetadata({ locale, path: PATH, title: t("title"), description: t("description"), locales: ["tr"], absoluteTitle: true })
}

export default async function MustafaKimdirPage({ params }: Props) {
  const { locale } = await params
  if (locale !== "tr") notFound()

  return (
    <Reveal variant="left">
      <JsonLd data={profileJsonLd(locale, PATH, "Mustafa Hasırcıoğlu kimdir?")} />
      <PageShell
        kicker="Biyografi"
        title="Mustafa Hasırcıoğlu kimdir?"
        description="Yazılım mühendisi ve kurucu; üretim ortamlarında çalışan, ölçeklenebilir backend ve altyapı sistemleri üzerine odaklanıyorum."
      >
        <SectionBlock>
          <div className="max-w-2xl space-y-4">
            <p className="ui-body text-base">
              Mustafa Hasırcıoğlu; Go, Kubernetes, dağıtık sistemler ve ödeme altyapıları konularında deneyimli bir yazılım
              mühendisidir. Ürünü uçtan uca sahiplenme, net iletişim ve uzun vadeli sürdürülebilir kod yaklaşımıyla çalışır.
            </p>
            <p className="ui-body">
              İzmir&apos;de yaşayıp uzaktan çalışmaktadır. MVP&apos;den ölçeğe kadar projelerde; mimari kararlar, gözlemlenebilirlik ve
              güvenli dağıtım süreçleriyle üretim kalitesini önceler.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/about"
              className="inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity duration-200 hover:opacity-90"
            >
              Hakkında
            </Link>
            <Link
              href="/contact"
              className="inline-flex rounded-md border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted"
            >
              İletişim
            </Link>
          </div>
        </SectionBlock>
      </PageShell>
    </Reveal>
  )
}
