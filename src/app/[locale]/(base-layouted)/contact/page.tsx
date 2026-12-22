"use client"

import { useState } from "react"
import { sendGAEvent } from "@next/third-parties/google"
import { useTranslations } from "next-intl"
import { Reveal } from "@/components/motion/Reveal"
import { revealDelay } from "@/components/motion/reveal-delay"
import { getPathname } from "@/i18n/navigation"
import { useLocale } from "next-intl"
import { CONTACT_EMAIL } from "@/lib/site"

const field =
  "w-full border-b border-[var(--border-color)] bg-transparent py-2 text-[16px] text-foreground outline-none placeholder:text-[var(--text-secondary)] focus:border-[var(--link-primary)]"

const kinds = ["consulting", "fulltime", "project", "infrastructure", "other"] as const

export default function ContactPage() {
  const t = useTranslations("contact")
  const locale = useLocale()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
    projectType: "consulting",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    sendGAEvent("event", "contact_form_submit", {
      category: "conversion",
      label: formData.projectType,
    })

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      if (response.ok && data.success) {
        alert(t("success"))
        setFormData({
          name: "",
          email: "",
          company: "",
          message: "",
          projectType: "consulting",
        })
      } else {
        alert(response.status === 400 ? t("invalid") : t("error", { email: CONTACT_EMAIL }))
      }
    } catch (error) {
      console.error("Form submission error:", error)
      alert(t("error", { email: CONTACT_EMAIL }))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <section className="home-grid-cell">
      <Reveal variant="left">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--link-primary)]"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          {t("kicker")}
        </p>
        <h1
          className="mt-3 max-w-xl text-[2.15rem] font-light leading-[1.05] text-foreground sm:text-[2.6rem]"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {t("title")}
        </h1>
        <p
          className="mt-3 max-w-md text-[17px] italic text-[var(--text-secondary)]"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          {t("line")}
        </p>
      </Reveal>

      <ul className="mt-8 w-full">
        {[
          [t("mail"), CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`],
          [t("time"), t("timeValue"), "https://calendly.com/hasircioglu"],
          [t("place"), t("placeValue"), getPathname({ href: "/about", locale })],
        ].map(([label, value, href], index) => (
          <li key={label} className="border-t border-[var(--border-color)]">
            <Reveal variant="rise" delay={revealDelay(index)}>
              <a
                href={href}
                className="flex items-baseline justify-between gap-6 py-3"
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                <span
                  className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)]"
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                >
                  {label}
                </span>
                <span
                  className="text-[1.05rem] font-medium text-foreground"
                  style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                >
                  {value}
                </span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal variant="settle" delay={0.06}>
        <form onSubmit={handleSubmit} className="mt-10 grid w-full gap-x-10 gap-y-5 md:grid-cols-2">
          <label className="block">
            <span className="text-[12px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">{t("name")}</span>
            <input id="name" name="name" autoComplete="name" required value={formData.name} onChange={handleInputChange} className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">{t("email")}</span>
            <input id="email" name="email" type="email" autoComplete="email" required value={formData.email} onChange={handleInputChange} className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">{t("company")}</span>
            <input id="company" name="company" autoComplete="organization" value={formData.company} onChange={handleInputChange} className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">{t("kind")}</span>
            <select id="projectType" name="projectType" value={formData.projectType} onChange={handleInputChange} className={field}>
              {kinds.map((kind) => (
                <option key={kind} value={kind}>{t(`kinds.${kind}`)}</option>
              ))}
            </select>
          </label>
          <label className="block md:col-span-2">
            <span className="text-[12px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">{t("note")}</span>
            <textarea id="message" name="message" required rows={5} value={formData.message} onChange={handleInputChange} className={`${field} resize-y`} />
          </label>
          <button type="submit" disabled={isSubmitting} className="ui-btn-primary w-fit disabled:opacity-50 md:col-span-2">
            {isSubmitting ? t("sending") : t("send")}
          </button>
        </form>
      </Reveal>
    </section>
  )
}
