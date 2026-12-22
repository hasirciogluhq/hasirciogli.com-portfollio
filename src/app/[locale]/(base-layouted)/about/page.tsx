import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { JsonLd } from "@/components/JsonLd"
import { Reveal } from "@/components/motion/Reveal"
import { revealDelay } from "@/components/motion/reveal-delay"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { faqJsonLd, pageMetadata, profileJsonLd, type Faq } from "@/lib/seo"

const serif = { fontFamily: "var(--font-newsreader), Georgia, serif" }
const display = { fontFamily: "var(--font-fraunces), Georgia, serif" }

const live = [
  ["deweloper.cloud", "https://deweloper.cloud"],
  ["hsrcpay.com", "https://hsrcpay.com"],
  ["ficksa.com", "https://ficksa.com"],
]

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta.about" })
  return pageMetadata({ locale, path: "/about", title: t("title"), description: t("description") })
}

function Kicker({ children }: { children: string }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]" style={serif}>
      {children}
    </p>
  )
}

function Heading({ children }: { children: string }) {
  return (
    <h2 className="mt-3 max-w-xl text-[1.7rem] font-light leading-[1.1] text-foreground" style={display}>
      {children}
    </h2>
  )
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "about" })
  const tMeta = await getTranslations({ locale, namespace: "meta" })
  const faq = t.raw("faq.items") as Faq[]

  return (
    <>
      <JsonLd data={profileJsonLd(locale, "/about", tMeta("about.title"))} />
      <JsonLd data={faqJsonLd(faq)} />

      <section className="home-grid-cell">
        <Reveal variant="left">
          <Kicker>{t("kicker")}</Kicker>
          <h1
            className="mt-3 max-w-3xl text-[2.15rem] font-light leading-[1.05] text-foreground sm:text-[2.6rem]"
            style={display}
          >
            {t("title")}
          </h1>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {(t.raw("intro") as string[]).map((line) => (
              <p key={line} className="text-[17px] leading-relaxed text-[var(--text-secondary)]" style={serif}>
                {line}
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="home-grid-cell home-grid-split">
        <Reveal variant="rise">
          <Kicker>{t("stack.kicker")}</Kicker>
          <Heading>{t("stack.title")}</Heading>
          <ul className="mt-6">
            {(t.raw("stack.items") as string[][]).map(([name, yearsLabel]) => (
              <li key={name} className="flex items-baseline justify-between gap-6 border-t border-[var(--border-color)] py-3">
                <span className="text-[1.15rem] font-medium text-foreground" style={display}>{name}</span>
                <span className="text-[15px] italic text-[var(--text-secondary)]" style={serif}>{yearsLabel}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="home-grid-cell home-grid-split">
        <Reveal variant="right">
          <Kicker>{t("count.kicker")}</Kicker>
          <Heading>{t("count.title")}</Heading>
          <ul className="mt-6">
            {(t.raw("count.items") as string[][]).map(([value, label]) => (
              <li key={label} className="flex items-baseline justify-between gap-6 border-t border-[var(--border-color)] py-3">
                <span className="text-[1.35rem] font-light tabular-nums text-foreground" style={display}>{value}</span>
                <span className="text-[15px] italic text-[var(--text-secondary)]" style={serif}>{label}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="home-grid-cell home-grid-split">
        <Reveal variant="fade">
          <Kicker>{t("expertise.kicker")}</Kicker>
          <Heading>{t("expertise.title")}</Heading>
          <ul className="mt-6">
            {(t.raw("expertise.items") as string[]).map((line, index) => (
              <li key={line} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[var(--border-color)] py-3">
                <span className="text-[13px] font-light tabular-nums text-[var(--text-secondary)]" style={display}>
                  0{index + 1}
                </span>
                <span className="text-[1.05rem] font-medium text-foreground" style={display}>{line}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="home-grid-cell home-grid-split">
        <Reveal variant="settle">
          <Kicker>{t("live.kicker")}</Kicker>
          <Heading>{t("live.title")}</Heading>
          <ul className="mt-6">
            {live.map(([name, href]) => (
              <li key={name} className="border-t border-[var(--border-color)]">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-baseline justify-between gap-6 py-3"
                >
                  <span className="text-[1.05rem] font-medium text-foreground" style={display}>{name}</span>
                  <span className="text-[13px] uppercase tracking-[0.14em] text-[var(--text-secondary)]" style={serif}>{t("live.open")}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="home-grid-cell">
        <Reveal variant="drop">
          <Kicker>{t("principles.kicker")}</Kicker>
          <Heading>{t("principles.title")}</Heading>
          <ol className="mt-8 grid gap-x-12 md:grid-cols-2">
            {(t.raw("principles.items") as string[][]).map(([title, line], index) => (
              <li key={title} className="border-t border-[var(--border-color)] py-4">
                <Reveal variant="rise" delay={revealDelay(index)}>
                  <p className="text-[13px] font-light tabular-nums text-[var(--text-secondary)]" style={display}>0{index + 1}</p>
                  <p className="mt-1 text-[1.35rem] font-semibold text-foreground" style={display}>{title}</p>
                  <p className="mt-1 max-w-md text-[15px] italic leading-relaxed text-[var(--text-secondary)]" style={serif}>{line}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="home-grid-cell">
        <Reveal variant="left">
          <Kicker>{t("years.kicker")}</Kicker>
          <Heading>{t("years.title")}</Heading>
          <p className="mt-3 max-w-xl text-[16px] italic text-[var(--text-secondary)]" style={serif}>
            {t("years.line")}
          </p>
          <ul className="mt-8">
            {(t.raw("years.items") as string[][]).map(([year, title, line]) => (
              <li key={year} className="grid grid-cols-1 gap-1 border-t border-[var(--border-color)] py-4 sm:grid-cols-[5.5rem_12rem_1fr] sm:gap-6">
                <span className="text-[14px] text-[var(--text-secondary)]" style={serif}>{year}</span>
                <span className="text-[1.15rem] font-medium text-foreground" style={display}>{title}</span>
                <span className="text-[16px] leading-relaxed text-[var(--text-secondary)]" style={serif}>{line}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="home-grid-cell">
        <Reveal variant="fade">
          <Kicker>{t("quote.kicker")}</Kicker>
          <blockquote className="mt-4 max-w-3xl text-[1.7rem] font-light italic leading-[1.25] text-foreground sm:text-[2rem]" style={display}>
            {t("quote.text")}
          </blockquote>
          <p className="mt-4 text-[15px] text-[var(--text-secondary)]" style={serif}>Mustafa Hasırcıoğlu</p>
        </Reveal>
      </section>

      <section className="home-grid-cell">
        <Reveal variant="rise">
          <Kicker>{t("faq.kicker")}</Kicker>
          <Heading>{t("faq.title")}</Heading>
          <dl className="mt-8">
            {faq.map((item) => (
              <div key={item.question} className="grid gap-1 border-t border-[var(--border-color)] py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
                <dt className="text-[1.15rem] font-medium leading-snug text-foreground" style={display}>{item.question}</dt>
                <dd className="max-w-2xl text-[16px] leading-relaxed text-[var(--text-secondary)]" style={serif}>{item.answer}</dd>
              </div>
            ))}
          </dl>
          {locale === "tr" ? (
            <p className="mt-4">
              <Link href="/mustafa-hasircioglu-kimdir" className="text-[17px] italic text-[var(--link-primary)]" style={serif}>
                {tMeta("biography.title")}
              </Link>
            </p>
          ) : null}
        </Reveal>
      </section>

      <section className="home-grid-cell">
        <Reveal variant="settle">
          <Kicker>{t("next.kicker")}</Kicker>
          <Heading>{t("next.title")}</Heading>
          <p className="mt-3 max-w-xl text-[17px] italic text-[var(--text-secondary)]" style={serif}>
            {t("next.line")}
          </p>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-8 gap-y-2">
            <Link href="/contact" className="text-[17px] italic text-[var(--link-primary)]" style={serif}>
              {t("next.write")}
            </Link>
            <Link href="/projects" className="text-[17px] italic text-[var(--text-secondary)]" style={serif}>
              {t("next.work")}
            </Link>
          </p>
        </Reveal>
      </section>
    </>
  )
}
