import { hasLocale } from "next-intl"
import { routing } from "@/i18n/routing"
import { llmsTxtResponse } from "@/lib/llms"

export const dynamic = "force-static"

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return new Response("Not found", { status: 404 })
  return llmsTxtResponse(locale)
}
