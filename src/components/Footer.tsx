"use client"

import { sendGAEvent } from "@next/third-parties/google"
import { useLocale, useTranslations } from "next-intl"
import { Reveal } from "@/components/motion/Reveal"
import { CONTACT_EMAIL, PROFILES } from "@/lib/site"

const serif = { fontFamily: "var(--font-newsreader), Georgia, serif" }
const display = { fontFamily: "var(--font-fraunces), Georgia, serif" }

export const Footer = () => {
  const t = useTranslations("footer")
  const locale = useLocale()
  const socialLinks = [
    { id: "github", name: "GitHub", href: PROFILES.github },
    { id: "linkedin", name: "LinkedIn", href: PROFILES.linkedin },
    { id: "twitter", name: "Twitter", href: PROFILES.twitter },
    { id: "mail", name: t("mail"), href: `mailto:${CONTACT_EMAIL}` },
  ]

  return (
    <footer className="home-grid-footer">
      <div className="flex w-full flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <Reveal variant="fade">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]" style={serif}>
              {t("kicker")}
            </p>
            <p className="mt-2 text-[1.7rem] font-light leading-none text-foreground" style={display}>
              Mustafa Hasırcıoğlu
            </p>
            <p className="mt-3 max-w-sm text-[16px] italic leading-relaxed text-[var(--text-secondary)]" style={serif}>
              {t("line")}
            </p>
            {/* Server-rendered on every page, so agents reading the HTML find the plain-text version. */}
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-[var(--text-secondary)]" style={serif}>
              {t.rich("agents", {
                link: (chunks) => (
                  <a href={`/${locale}/llms.txt`} className="text-[var(--link-primary)] underline underline-offset-2">
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
        </Reveal>
        <Reveal variant="rise" delay={0.06} className="flex flex-col gap-3 sm:items-end">
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            {socialLinks.map((s) => (
              <a
                key={s.id}
                href={s.href}
                // Brand names: Turkish uppercasing would turn "GitHub" into "GİTHUB".
                lang={s.id === "mail" ? undefined : "en"}
                target={s.href.startsWith("http") ? "_blank" : undefined}
                rel={s.href.startsWith("http") ? "me noopener noreferrer" : undefined}
                onClick={() =>
                  sendGAEvent("event", "social_link_click", {
                    category: "engagement",
                    label: s.id,
                  })
                }
                className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors duration-200 hover:text-foreground"
                style={serif}
              >
                {s.name}
              </a>
            ))}
          </p>
          <p className="text-[13px] text-[var(--text-secondary)]" style={serif}>
            © {new Date().getFullYear()} Mustafa Hasırcıoğlu
          </p>
        </Reveal>
      </div>
    </footer>
  )
}
