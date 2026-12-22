import { defineRouting } from "next-intl/routing"

export const LOCALE_COOKIE = "NEXT_LOCALE"
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/**
 * Every page URL carries its language (/en/about, /tr/about), so a shared link always opens
 * in the language it was shared in. URLs without a language are resolved in src/proxy.ts.
 */
export const routing = defineRouting({
  locales: ["en", "tr", "ru"],
  defaultLocale: "en",
  localePrefix: "always",
  localeCookie: { name: LOCALE_COOKIE, maxAge: LOCALE_COOKIE_MAX_AGE },
  // hreflang comes from page metadata, which knows which translations really exist.
  alternateLinks: false,
})

export type Locale = (typeof routing.locales)[number]

export const localeNames: Record<Locale, string> = { en: "English", tr: "Türkçe", ru: "Русский" }

export const ogLocales: Record<Locale, string> = { en: "en_US", tr: "tr_TR", ru: "ru_RU" }
