"use client"

import { cn } from "@/lib/utils"
import Image from "next/image"
import { Calendar, Clock } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

import { TagPill } from "./TagPill"
import { formatDate } from "@/lib/blog-utils"
import type { BlogPostMeta } from "@/lib/blog"

interface BlogCardProps {
  post: BlogPostMeta
  variant?: "grid" | "list" | "spotlight"
  priority?: boolean
  className?: string
}

export function BlogCard({ post, variant = "grid", priority = false, className }: BlogCardProps) {
  if (variant === "list") {
    return <BlogCardList post={post} priority={priority} className={className} />
  }

  if (variant === "spotlight") {
    return <BlogCardSpotlight post={post} priority={priority} className={className} />
  }

  return <BlogCardGrid post={post} priority={priority} className={className} />
}

function BlogCardGrid({ post, priority, className }: Omit<BlogCardProps, "variant">) {
  const t = useTranslations("blog")
  const locale = useLocale()
  return (
    <Link href={`/blog/${post.slug}`} className={cn("block h-full", className)}>
      <div className="surface-card h-full overflow-hidden p-0">
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-transparent to-transparent" />
          {post.primaryTag && (
            <div className="absolute left-3 top-3">
              <TagPill {...post.primaryTag} variant="filled" size="sm" clickable={false} />
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <TagPill key={tag.slug} {...tag} size="sm" clickable={false} />
            ))}
          </div>

          <h3 className="ui-heading-3 mb-1.5 line-clamp-2 leading-snug">
            {post.title}
          </h3>

          <p className="ui-body mb-3 line-clamp-3">{post.excerpt}</p>

          <div className="ui-caption flex items-center gap-3 text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" strokeWidth={1.5} />
              <span>{formatDate(post.publishedAt, "short", locale)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" strokeWidth={1.5} />
              <span>{t("minutes", { count: post.readingTime })}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
            {post.author.avatar ? (
              <Image
                src={post.author.avatar}
                alt={post.author.title}
                width={22}
                height={22}
                className="aspect-square rounded-full object-cover"
              />
            ) : (
              <div className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-muted ui-caption font-semibold text-muted-foreground">
                {post.author.title?.charAt(0) || "?"}
              </div>
            )}
            <span className="ui-caption text-muted-foreground">{post.author.title || "Anonymous"}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

function BlogCardList({ post, priority, className }: Omit<BlogCardProps, "variant">) {
  const t = useTranslations("blog")
  const locale = useLocale()
  return (
    <Link href={`/blog/${post.slug}`} className={cn("block", className)}>
      <div className="surface-card overflow-hidden p-0">
        <div className="flex flex-col md:flex-row">
          <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden md:aspect-[4/3] md:w-72">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
              priority={priority}
              sizes="(max-width: 768px) 100vw, 320px"
            />
          </div>

          <div className="flex flex-1 flex-col justify-center p-5 md:p-6">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {post.primaryTag && (
                <TagPill {...post.primaryTag} variant="filled" size="sm" clickable={false} />
              )}
              {post.tags.slice(0, 2).map((tag) => (
                <TagPill key={tag.slug} {...tag} size="sm" clickable={false} />
              ))}
            </div>

            <h3 className="ui-heading-2 mb-2 leading-tight">
              {post.title}
            </h3>

            <p className="ui-body mb-4 line-clamp-3">{post.excerpt}</p>

            <div className="flex items-center gap-3">
              {post.author.avatar ? (
                <Image
                  src={post.author.avatar}
                  alt={post.author.title}
                  width={32}
                  height={32}
                  className="aspect-square rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted ui-nav font-semibold text-muted-foreground">
                  {post.author.title?.charAt(0) || "?"}
                </div>
              )}
              <div>
                <div className="ui-nav font-semibold text-foreground">{post.author.title || "Anonymous"}</div>
                <div className="ui-caption flex items-center gap-2 text-muted-foreground">
                  <span>{formatDate(post.publishedAt, "short", locale)}</span>
                  <span>·</span>
                  <span>{t("minutesRead", { count: post.readingTime })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

function BlogCardSpotlight({ post, priority, className }: Omit<BlogCardProps, "variant">) {
  const t = useTranslations("blog")
  const locale = useLocale()
  return (
    <Link href={`/blog/${post.slug}`} className={cn("block", className)}>
      <div className="surface-card overflow-hidden p-0">
        <div className="relative aspect-[21/9] overflow-hidden">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            priority={priority}
            sizes="(max-width: 1200px) 100vw, 1200px"
          />
          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
            <div className="mb-3 flex flex-wrap gap-2">
              {post.primaryTag && (
                <TagPill {...post.primaryTag} variant="filled" size="md" clickable={false} />
              )}
              {post.tags.slice(0, 2).map((tag) => (
                <TagPill key={tag.slug} {...tag} size="md" clickable={false} />
              ))}
            </div>

            <h2 className="ui-heading-1 mb-2 max-w-3xl !text-white">
              {post.title}
            </h2>

            <p className="mb-4 line-clamp-2 max-w-2xl font-sans text-[13px] font-normal leading-relaxed text-white/85">
              {post.excerpt}
            </p>

            <div className="flex items-center gap-3">
              {post.author.avatar ? (
                <Image
                  src={post.author.avatar}
                  alt={post.author.title}
                  width={36}
                  height={36}
                  className="aspect-square rounded-full border border-white/20 object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-sm font-semibold text-white">
                  {post.author.title?.charAt(0) || "?"}
                </div>
              )}
              <div>
                <div className="ui-nav font-semibold text-white">{post.author.title || "Anonymous"}</div>
                <div className="ui-caption flex items-center gap-2 text-white/75">
                  <span>{formatDate(post.publishedAt, "short", locale)}</span>
                  <span>·</span>
                  <span>{t("minutesRead", { count: post.readingTime })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
