import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

const serif = { fontFamily: "var(--font-newsreader), Georgia, serif" }
const display = { fontFamily: "var(--font-fraunces), Georgia, serif" }

export default function NotFound() {
  const t = useTranslations("notFound")
  return (
    <section className="home-grid-cell">
      <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]" style={serif}>
        {t("kicker")}
      </p>
      <h1 className="mt-3 max-w-3xl text-[2.15rem] font-light leading-[1.05] text-foreground sm:text-[2.6rem]" style={display}>
        {t("title")}
      </h1>
      <p className="mt-3 max-w-xl text-[17px] italic text-[var(--text-secondary)]" style={serif}>
        {t("line")}
      </p>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-8 gap-y-2">
        <Link href="/" className="text-[17px] italic text-[var(--link-primary)]" style={serif}>
          {t("home")}
        </Link>
        <Link href="/blog" className="text-[17px] italic text-[var(--text-secondary)]" style={serif}>
          {t("blog")}
        </Link>
      </p>
    </section>
  )
}
