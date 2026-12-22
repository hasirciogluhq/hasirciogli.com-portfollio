"use client"

import { sendGAEvent } from "@next/third-parties/google"
import { useTranslations } from "next-intl"
import { HomeSection } from "@/components/home/HomeSection"
import { Reveal } from "@/components/motion/Reveal"
import { Link } from "@/i18n/navigation"
import { CONTACT_EMAIL } from "@/lib/site"

export const CTASection = () => {
  const t = useTranslations("home.cta")
  const track = (label: string) => {
    sendGAEvent("event", "cta_click", { category: "conversion", label })
  }

  return (
    <HomeSection embedded measure={false} id="note" sectionClassName="home-grid-cta">
      <div className="flex w-full flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <Reveal variant="settle">
          <h2
            className="max-w-md text-[2rem] font-light leading-[1.05] text-foreground sm:text-[2.5rem]"
            style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
          >
            {t("title")}
          </h2>
          <p
            className="mt-3 max-w-sm text-[17px] italic text-[var(--text-secondary)]"
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
          >
            {t("line")}
          </p>
        </Reveal>
        <Reveal variant="fade" delay={0.06} className="flex flex-col items-start gap-2 sm:items-end">
          <Link
            href="/contact"
            onClick={() => track("contact")}
            className="ui-btn-primary"
          >
            {t("write")}
          </Link>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            onClick={() => track("email")}
            className="text-[15px] text-[var(--link-primary)]"
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
          >
            {CONTACT_EMAIL}
          </a>
          <a
            href="https://calendly.com/hasircioglu"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("calendar")}
            className="text-[13px] uppercase tracking-[0.16em] text-[var(--text-secondary)]"
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
          >
            {t("time")}
          </a>
        </Reveal>
      </div>
    </HomeSection>
  )
}
