"use client"

import { ChevronRight } from "lucide-react"
import { sendGAEvent } from "@next/third-parties/google"
import { useLocale, useTranslations } from "next-intl"
import { HomeSection } from "@/components/home/HomeSection"
import { Reveal } from "@/components/motion/Reveal"
import { revealDelay } from "@/components/motion/reveal-delay"
import { useSwipePages } from "@/components/motion/useSwipePages"
import { Link } from "@/i18n/navigation"
import { formatDate } from "@/lib/blog-utils"

type Highlight = { slug: string; title: string; publishedAt: string; readingTime: number; author: string }

const PAGE_SIZE = 3

const cols =
  "grid grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-x-4 md:grid-cols-[minmax(0,1.6fr)_7.5rem_4.5rem_minmax(8rem,0.7fr)_1.25rem]"

export const BlogHighlights = ({ posts: allPosts }: { posts: Highlight[] }) => {
  const t = useTranslations("home.writing")
  const tBlog = useTranslations("blog")
  const locale = useLocale()
  const pages = Array.from({ length: Math.ceil(allPosts.length / PAGE_SIZE) }, (_, index) =>
    allPosts.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE),
  )
  const { ref, page, go, bind } = useSwipePages<HTMLUListElement>(pages.length)
  const posts = pages[page] ?? []
  return (
    <HomeSection embedded card={false} measure={false} id="writing" sectionClassName="home-grid-posts">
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

      <div className="mt-6">
        <div
          className={`${cols} pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)]`}
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          <span>{tBlog("piece")}</span>
          <span className="hidden md:inline">{tBlog("when")}</span>
          <span>{tBlog("read")}</span>
          <span className="hidden md:inline">{tBlog("author")}</span>
          <span className="sr-only">{tBlog("open")}</span>
        </div>
        <div className="touch-pan-y overflow-x-clip" {...bind}>
        <ul ref={ref}>
          {posts.map((post, index) => (
            <li key={post.slug} className="border-t border-[var(--border-color)]">
              <Reveal variant="rise" delay={revealDelay(index)}>
                <Link
                  href={`/blog/${post.slug}`}
                  onClick={() =>
                    sendGAEvent("event", "blog_post_click", {
                      category: "engagement",
                      label: `/blog/${post.slug}`,
                    })
                  }
                  className={`${cols} group py-3.5 text-foreground`}
                >
                  <span
                    className="min-w-0 text-[1.05rem] font-medium leading-snug"
                    style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
                  >
                    {post.title}
                  </span>
                  <span
                    className="hidden text-[14px] text-[var(--text-secondary)] md:inline"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    {formatDate(post.publishedAt, "short", locale)}
                  </span>
                  <span
                    className="text-[14px] italic text-[var(--text-secondary)]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    {tBlog("minutes", { count: post.readingTime })}
                  </span>
                  <span
                    className="hidden truncate text-[14px] text-[var(--text-secondary)] md:inline"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    {post.author}
                  </span>
                  <ChevronRight
                    className="h-4 w-4 justify-self-end text-[var(--link-primary)] opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        </div>
        <div className="mt-4 flex items-center justify-center gap-1">
          {pages.map((_, index) => {
            const on = page === index
            return (
              <button
                key={index}
                type="button"
                aria-label={t("page", { page: String(index + 1).padStart(2, "0") })}
                aria-current={on ? "true" : undefined}
                onClick={() => go(index)}
                className={`px-3 py-2 text-[13px] tabular-nums leading-none ${on ? "font-semibold text-foreground" : "font-normal text-[var(--text-secondary)]"
                  }`}
                style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
              >
                {String(index + 1).padStart(2, "0")}
              </button>
            )
          })}
        </div>
      </div>
    </HomeSection>
  )
}
