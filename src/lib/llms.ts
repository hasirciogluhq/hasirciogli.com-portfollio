import { getTranslations } from "next-intl/server"
import projectsData from "@/data/projects.json"
import skillsData from "@/data/skills.json"
import { localeNames, routing, type Locale } from "@/i18n/routing"
import { getAllPosts } from "@/lib/blog"
import { getLearnPages } from "@/lib/learn"
import { absoluteUrl, type Faq } from "@/lib/seo"
import { CONTACT_EMAIL, PROFILES, SITE_NAME, SITE_URL } from "@/lib/site"

/** Descriptions are in messages/<locale>.json under "llms.repos". */
const repos: Array<{ name: string; docs?: string }> = [
  { name: "xlang", docs: "https://hasirciogluhq.github.io/xlang-docs/" },
  { name: "xdatabase-proxy", docs: "https://hasirciogluhq.github.io/xdatabase-proxy/" },
  { name: "tokenix", docs: "https://hasirciogluhq.github.io/tokenix/" },
  { name: "devblob" },
  { name: "widgets-pro" },
  { name: "migrator" },
  { name: "xelection" },
  { name: "zigzag-engine" },
  { name: "x-protocol" },
]

const pages = [
  ["about", "/about"],
  ["projects", "/projects"],
  ["caseStudies", "/case-studies"],
  ["blog", "/blog"],
  ["learn", "/learn"],
  ["contact", "/contact"],
] as const

export function llmsTxtUrl(locale?: Locale) {
  return locale ? absoluteUrl(locale, "/llms.txt") : `${SITE_URL}/llms.txt`
}

/** Everything public about the site owner as Markdown (https://llmstxt.org). */
export async function buildLlmsTxt(locale: Locale): Promise<string> {
  const t = await getTranslations({ locale, namespace: "llms" })
  const meta = await getTranslations({ locale, namespace: "meta" })
  const about = await getTranslations({ locale, namespace: "about" })
  const author = await getTranslations({ locale, namespace: "author" })
  const items = await getTranslations({ locale, namespace: "projectItems" })
  const category = await getTranslations({ locale, namespace: "projectCategories" })
  const skillCategory = await getTranslations({ locale, namespace: "home.skills.categories" })

  const projectText = (id: string, field: string, fallback: string) => {
    const key = `${id}.${field}` as never
    return items.has(key) ? (items(key) as string) : fallback
  }

  const skills = new Map<string, string[]>()
  for (const skill of skillsData.skills) {
    skills.set(skill.category, [...(skills.get(skill.category) ?? []), skill.name])
  }

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${meta("home.description")}`,
    "",
    t("note", { url: SITE_URL }),
    "",
    `## ${t("profile")}`,
    "",
    `- ${t("name")}: ${SITE_NAME} (Mustafa Hasircioglu, hasirciogluhq)`,
    `- ${t("role")}: ${author("role")}`,
    `- ${t("location")}: ${t("locationValue")}`,
    `- ${t("website")}: ${SITE_URL}`,
    `- GitHub: ${PROFILES.github}`,
    `- LinkedIn: ${PROFILES.linkedin}`,
    `- X / Twitter: ${PROFILES.twitter}`,
    "",
    ...(about.raw("intro") as string[]),
    "",
    `## ${t("expertise")}`,
    "",
    ...(about.raw("expertise.items") as string[]).map((line) => `- ${line}`),
    "",
    `## ${t("experience")}`,
    "",
    ...(about.raw("stack.items") as string[][]).map(([name, years]) => `- ${name}: ${years}`),
    ...(about.raw("count.items") as string[][]).map(([value, label]) => `- ${label}: ${value}`),
    "",
    `## ${t("skills")}`,
    "",
    ...Array.from(skills, ([name, list]) => `- ${skillCategory(name as "Languages")}: ${list.join(", ")}`),
    "",
    `## ${t("timeline")}`,
    "",
    ...(about.raw("years.items") as string[][]).map(([year, title, line]) => `- ${year}, ${title}: ${line}`),
    "",
    `## ${t("principles")}`,
    "",
    ...(about.raw("principles.items") as string[][]).map(([title, line]) => `- ${title}: ${line}`),
    "",
    `## ${t("products")}`,
  ]

  for (const project of projectsData.projects) {
    lines.push(
      "",
      `### ${project.title}`,
      "",
      projectText(project.id, "longDescription", project.longDescription),
      "",
      `- ${t("website")}: ${project.liveUrl}`,
      `- ${t("role")}: ${projectText(project.id, "role", project.role)}`,
      `- ${category(project.category as "all")}: ${projectText(project.id, "description", project.description)}`,
      `- ${t("stack")}: ${project.technologies.join(", ")}`,
    )
    if (project.metrics) {
      lines.push(`- ${projectText(project.id, "metric", project.metrics.label)}: ${project.metrics.value}`)
    }
  }

  lines.push("", `## ${t("openSource")}`, "")
  for (const { name, docs } of repos) {
    const documentation = docs ? ` ([${t("documentation")}](${docs}))` : ""
    lines.push(`- [${name}](${PROFILES.github}/${name}): ${t(`repos.${name}` as "repos.xlang")}${documentation}`)
  }

  lines.push("", `## ${t("faq")}`)
  for (const { question, answer } of about.raw("faq.items") as Faq[]) lines.push("", `### ${question}`, "", answer)

  lines.push(
    "",
    `## ${t("contact")}`,
    "",
    `- [${t("form")}](${absoluteUrl(locale, "/contact")})`,
    `- ${t("email")}: ${CONTACT_EMAIL}`,
    `- [${t("meeting")}](https://calendly.com/hasircioglu)`,
    "",
    `## ${t("pages")}`,
    "",
    ...pages.map(([key, path]) => `- [${meta(`${key}.title`)}](${absoluteUrl(locale, path)}): ${meta(`${key}.description`)}`),
  )

  const learn = getLearnPages(locale)
  if (learn.length > 0) {
    lines.push("", `## ${t("learn")}`, "")
    for (const page of learn) {
      lines.push(`- [${page.title}](${absoluteUrl(locale, `/learn/${page.slug}`)}): ${page.description}`)
    }
  }

  const posts = await getAllPosts(locale)
  if (posts.length > 0) {
    lines.push("", `## ${t("blog")}`, "")
    for (const post of posts) {
      lines.push(`- [${post.title}](${absoluteUrl(locale, `/blog/${post.slug}`)}) (${post.publishedAt}): ${post.excerpt}`)
    }
  }

  lines.push(
    "",
    `## ${t("languages")}`,
    "",
    ...routing.locales
      .filter((other) => other !== locale)
      .map((other) => `- [${localeNames[other]}](${llmsTxtUrl(other)})`),
    "",
    `## ${t("feeds")}`,
    "",
    `- ${SITE_URL}/sitemap.xml`,
    `- ${SITE_URL}/blog/sitemap.xml`,
    `- ${SITE_URL}/rss/${locale}.xml`,
  )

  return `${lines.join("\n")}\n`
}

export async function llmsTxtResponse(locale: Locale) {
  return new Response(await buildLlmsTxt(locale), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
