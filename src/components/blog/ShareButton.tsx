'use client'

import { Share2 } from "lucide-react"
import { useTranslations } from "next-intl"

interface ShareButtonProps {
  title: string
  excerpt: string
}

export function ShareButton({ title, excerpt }: ShareButtonProps) {
  const t = useTranslations("blog")
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        text: excerpt,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <button
      onClick={handleShare}
      aria-label={t("share")}
      className="ml-auto inline-flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/80"
    >
      <Share2 className="w-4 h-4" />
      <span className="hidden sm:inline">{t("share")}</span>
    </button>
  )
}

