import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Fraunces, JetBrains_Mono, Newsreader } from "next/font/google"
import { Analytics } from "@vercel/analytics/react"
import { GoogleAnalytics } from "@next/third-parties/google"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getTranslations } from "next-intl/server"
import "../globals.css"
import { JsonLd } from "@/components/JsonLd"
import { ThemeProvider } from "@/components/theme-provider"
import { routing } from "@/i18n/routing"
import { siteJsonLd } from "@/lib/seo"
import { SITE_NAME, SITE_URL } from "@/lib/site"

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
})

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  style: ["normal", "italic"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  preload: false,
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

/** Site-wide defaults; every page adds its own title, canonical and social tags via pageMetadata(). */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  manifest: "/manifest.json",
  appleWebApp: { title: SITE_NAME },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale })

  return (
    <html lang={locale} className="dark" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${newsreader.variable} ${jetbrainsMono.variable} min-h-screen bg-background font-sans antialiased`}
      >
        <JsonLd data={siteJsonLd(locale, t("author.role"), t("meta.home.description"))} />
        <NextIntlClientProvider>
          <ThemeProvider>
            {children}
            <Analytics />
            <GoogleAnalytics gaId="G-LSSWDGXJ9V" />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
