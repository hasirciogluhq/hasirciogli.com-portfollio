import { hasLocale } from "next-intl"
import createMiddleware from "next-intl/middleware"
import type { NextRequest } from "next/server"
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, routing } from "./i18n/routing"

const handleI18n = createMiddleware(routing)

/**
 * Which language opens:
 * 1. A URL with a language (/tr/about) always wins, and becomes the saved language.
 * 2. A URL without one (/, /about) goes to the saved language,
 *    or on a first visit to the browser language.
 */
export default function proxy(request: NextRequest) {
  const response = handleI18n(request)

  const locale = request.nextUrl.pathname.split("/")[1]
  if (hasLocale(routing.locales, locale) && request.cookies.get(LOCALE_COOKIE)?.value !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", sameSite: "lax", maxAge: LOCALE_COOKIE_MAX_AGE })
  }
  return response
}

export const config = {
  // Pages only: skip APIs, Next.js internals and anything with a file extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
}
