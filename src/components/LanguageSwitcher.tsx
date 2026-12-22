"use client"

import { useParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { localeNames, routing } from "@/i18n/routing"

/** Same page, other language. Following a link also saves that language (see src/proxy.ts). */
export function LanguageSwitcher() {
  const t = useTranslations("nav")
  const current = useLocale()
  const pathname = usePathname()
  // Re-render on client navigation between dynamic pages.
  useParams()

  return (
    <div role="group" aria-label={t("language")} className="flex shrink-0 items-center gap-2">
      {routing.locales.map((locale) => {
        const active = locale === current
        return (
          <Link
            key={locale}
            // The biography is Turkish only; the other languages have the about page.
            href={pathname === "/mustafa-hasircioglu-kimdir" && locale !== "tr" ? "/about" : pathname}
            locale={locale}
            hrefLang={locale}
            lang={locale}
            title={localeNames[locale]}
            aria-label={`${locale.toUpperCase()} · ${localeNames[locale]}`}
            aria-current={active ? "true" : undefined}
            className={`relative top-px py-2 text-[11px] font-medium leading-none tracking-[0.18em] transition-colors duration-200 hover:text-foreground ${
              active ? "text-foreground underline decoration-[var(--link-primary)] underline-offset-4" : "text-[var(--text-secondary)]"
            }`}
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
          >
            {locale.toUpperCase()}
          </Link>
        )
      })}
    </div>
  )
}
