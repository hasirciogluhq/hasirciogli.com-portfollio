import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Reveal } from "@/components/motion/Reveal"
import { revealDelay } from "@/components/motion/reveal-delay"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { getLearnPages } from "@/lib/learn"
import { pageMetadata } from "@/lib/seo"

const serif = { fontFamily: "var(--font-newsreader), Georgia, serif" }
const display = { fontFamily: "var(--font-fraunces), Georgia, serif" }

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta.learn" })
  return pageMetadata({ locale, path: "/learn", title: t("title"), description: t("description") })
}

export default async function LearnIndexPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "learn" })
  const pages = getLearnPages(locale)

  return (
    <section className="home-grid-cell">
      <Reveal variant="fade">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]" style={serif}>
          {t("kicker")}
        </p>
        <h1 className="mt-3 max-w-xl text-[2.15rem] font-light leading-[1.05] text-foreground sm:text-[2.6rem]" style={display}>
          {t("title")}
        </h1>
        <p className="mt-3 max-w-xl text-[17px] italic text-[var(--text-secondary)]" style={serif}>
          {t("line")}
        </p>
      </Reveal>

      {pages.length === 0 ? (
        <p className="mt-8 text-[17px] italic text-[var(--text-secondary)]" style={serif}>{t("empty")}</p>
      ) : (
        <ul className="mt-8">
          {pages.map((page, index) => (
            <li key={page.slug} className="border-t border-[var(--border-color)]">
              <Reveal variant="rise" delay={revealDelay(index)}>
                <Link href={`/learn/${page.slug}`} className="grid gap-1 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-10">
                  <h2 className="text-[1.25rem] font-medium leading-snug text-foreground" style={display}>{page.title}</h2>
                  <p className="text-[16px] leading-relaxed text-[var(--text-secondary)]" style={serif}>{page.description}</p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
