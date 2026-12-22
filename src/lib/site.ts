/** Site identity used by metadata, structured data, sitemaps, feeds and llms.txt. */
export const SITE_NAME = "Mustafa Hasırcıoğlu"
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://hasircioglu.dev").replace(/\/$/, "")
export const CONTACT_EMAIL = "mustafa@hasirciogluhq.com"

export const PROFILES = {
  github: "https://github.com/hasirciogluhq",
  linkedin: "https://linkedin.com/in/hasircioglu",
  twitter: "https://twitter.com/hasirciogluhq",
}
