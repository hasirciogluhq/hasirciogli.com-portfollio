import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { CONTACT_EMAIL, PROFILES } from "@/lib/site"

const serif = { fontFamily: "var(--font-newsreader), Georgia, serif" }

const sections = ["keep", "stack", "movements", "writing", "voices", "note"] as const

export const PageRails = () => {
  const t = useTranslations("rails")
  const elsewhere = [
    { label: "GitHub", href: PROFILES.github, external: true },
    { label: "LinkedIn", href: PROFILES.linkedin, external: true },
    { label: "Twitter", href: PROFILES.twitter, external: true },
    { label: t("mail"), href: `mailto:${CONTACT_EMAIL}`, external: false },
    { label: t("calendar"), href: "https://calendly.com/hasircioglu", external: true },
  ]

  return (
    <nav aria-label={t("label")} className="home-grid-rails">
      <p
        className="flex h-6 items-center justify-between gap-x-4 overflow-x-auto border-b border-[var(--border-color)] px-[var(--pad)] text-[10px] font-medium uppercase leading-none tracking-[0.2em] text-[var(--text-secondary)]"
        style={serif}
      >
        {sections.map((section) => (
          <Link key={section} href={`/#${section}`} className="relative top-px shrink-0 hover:text-foreground">
            {t(section)}
          </Link>
        ))}
      </p>
      <p
        className="flex h-9 items-center justify-between gap-x-6 overflow-x-auto px-[var(--pad)] text-[11px] font-medium uppercase leading-none tracking-[0.18em] text-[var(--text-secondary)]"
        style={serif}
      >
        {elsewhere.map((item) => (
          <a
            key={item.label}
            href={item.href}
            // Brand names: Turkish uppercasing would turn "GitHub" into "GİTHUB".
            lang={item.external && item.label !== t("calendar") ? "en" : undefined}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "me noopener noreferrer" : undefined}
            className="relative top-px shrink-0 hover:text-foreground"
          >
            {item.label}
          </a>
        ))}
      </p>
    </nav>
  )
}
