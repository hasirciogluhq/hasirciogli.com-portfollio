"use client"

import { ChevronRight } from "lucide-react"
import { sendGAEvent } from "@next/third-parties/google"
import { useTranslations } from "next-intl"
import { HomeSection } from "@/components/home/HomeSection"
import { OrbitLogos } from "@/components/home/OrbitLogos"
import { Reveal } from "@/components/motion/Reveal"
import { Link } from "@/i18n/navigation"

export const HeroSection = () => {
  const t = useTranslations("home.hero")
  const handleCTAClick = () => {
    sendGAEvent("event", "hero_cta_click", {
      category: "engagement",
      label: "Discover philosophy",
    })
  }

  return (
    <HomeSection embedded card={false} measure={false} sectionClassName="home-grid-hero">
      <div className="flex w-full flex-col gap-8 md:flex-row md:items-center md:justify-between md:gap-10">
        {/* Slides in without fading: the headline must be visible before any script runs. */}
        <div className="min-w-0 flex-1 space-y-5 duration-200 motion-safe:animate-in motion-safe:slide-in-from-left-3">
          <p className="ui-kicker">{t("kicker")}</p>
          <h1
            className="max-w-[16ch] text-[2.65rem] leading-[0.98] tracking-[-0.025em] text-foreground sm:text-[3.25rem]"
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontWeight: 320,
              fontVariationSettings: '"SOFT" 0, "WONK" 0, "opsz" 144',
            }}
          >
            {t("title")}
          </h1>
          <p className="ui-body max-w-md">
            {t("line")}
          </p>
          <div className="flex items-baseline gap-6 pt-2">
            <Link
              href="/about"
              onClick={handleCTAClick}
              className="group inline-flex items-center gap-1 text-[17px] italic text-foreground"
              style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
            >
              {t("philosophy")}
              <ChevronRight
                className="h-3.5 w-3.5 text-[var(--link-primary)] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                strokeWidth={1.5}
                aria-hidden
              />
            </Link>
            <Link
              href="/contact"
              className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)]"
              style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
            >
              {t("contact")}
            </Link>
          </div>
        </div>
        <Reveal variant="fade" delay={0.06} className="relative h-[220px] w-full min-w-0 md:h-[420px] md:flex-1">
          <OrbitLogos />
        </Reveal>
      </div>
    </HomeSection>
  )
}
