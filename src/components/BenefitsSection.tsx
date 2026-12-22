import { useTranslations } from "next-intl"
import { HomeSection } from "@/components/home/HomeSection"
import { Reveal } from "@/components/motion/Reveal"
import { revealDelay } from "@/components/motion/reveal-delay"

type Outcome = { title: string; line: string; detail: string }

export const BenefitsSection = () => {
  const t = useTranslations("home.benefits")
  const outcomes = t.raw("items") as Outcome[]

  return (
    <HomeSection embedded id="keep" sectionClassName="home-grid-benefits">
      <Reveal variant="fade">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          {t("kicker")}
        </p>
        <h2
          className="mt-3 text-[1.85rem] font-light leading-[1.05] text-foreground"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {t("title")}
        </h2>
      </Reveal>
      <ol className="mt-6">
        {outcomes.map((item, index) => (
          <li key={item.title} className="py-3">
            <Reveal variant="rise" delay={revealDelay(index)}>
              <p
                className="text-[13px] font-light tabular-nums text-[var(--text-secondary)]"
                style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
              >
                0{index + 1}
              </p>
              <p
                className="mt-1 text-[1.25rem] font-semibold leading-none text-foreground"
                style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
              >
                {item.title}
              </p>
              <p
                className="mt-1.5 text-[15px] italic text-[var(--text-secondary)]"
                style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              >
                {item.line}
              </p>
              <p
                className="mt-1 text-[15px] font-normal text-foreground"
                style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              >
                {item.detail}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>
    </HomeSection>
  )
}
