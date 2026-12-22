/**
 * Client-safe blog utility functions
 * These can be imported in both client and server components
 */

export function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200
  const words = content.trim().split(/\s+/).length
  return Math.ceil(words / wordsPerMinute)
}

const dateLocales: Record<string, string> = { en: "en-GB", tr: "tr-TR", ru: "ru-RU" }

export function formatDate(date: string | Date, format: "short" | "long" = "long", locale = "en"): string {
  return new Date(date).toLocaleDateString(dateLocales[locale] ?? "en-GB", {
    day: "numeric",
    month: format,
    year: "numeric",
    timeZone: "UTC",
  })
}
