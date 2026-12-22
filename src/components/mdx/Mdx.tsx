import type { MDXComponents } from "mdx/types"
import { MDXRemote } from "next-mdx-remote/rsc"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypeHighlight from "rehype-highlight"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"
import { Link } from "@/i18n/navigation"

const linkClass = "font-medium text-primary underline-offset-4 transition-colors hover:underline"

const H2: MDXComponents["h2"] = ({ children, id }) => (
  <h2 id={id} className="mt-8 mb-4 scroll-mt-6 border-b border-border pb-2 font-sans text-2xl font-semibold tracking-tight text-foreground">
    {children}
  </h2>
)

const components: MDXComponents = {
  // The page title is the only H1.
  h1: H2,
  h2: H2,
  h3: ({ children, id }) => (
    <h3 id={id} className="mt-6 mb-3 scroll-mt-6 text-xl font-semibold text-foreground">{children}</h3>
  ),
  h4: ({ children, id }) => (
    <h4 id={id} className="mt-5 mb-2 scroll-mt-6 text-lg font-semibold text-foreground">{children}</h4>
  ),
  h5: ({ children }) => (
    <h5 className="mt-4 mb-2 text-base font-semibold text-foreground">{children}</h5>
  ),
  h6: ({ children }) => (
    <h6 className="mt-3 mb-2 text-sm font-semibold text-foreground">{children}</h6>
  ),
  p: ({ children }) => (
    <p className="mb-4 text-[15px] leading-relaxed text-muted-foreground">{children}</p>
  ),
  a: ({ href = "", children }) =>
    // "/blog/x" stays in the reader's language.
    href.startsWith("/") ? (
      <Link href={href} className={linkClass}>{children}</Link>
    ) : (
      <a href={href} className={linkClass}>{children}</a>
    ),
  ul: ({ children }) => (
    <ul className="mb-4 ml-4 list-inside list-disc space-y-1.5 text-muted-foreground">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-4 ml-4 list-inside list-decimal space-y-1.5 text-muted-foreground">{children}</ol>
  ),
  li: ({ children }) => <li className="text-[15px] leading-relaxed">{children}</li>,
  code: ({ children }) => (
    <code className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="mb-6 overflow-x-auto rounded-lg border border-border bg-card p-4 text-sm text-card-foreground">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-6 border-l-2 border-primary pl-4 italic text-muted-foreground">{children}</blockquote>
  ),
  hr: () => <hr className="my-8 border-border" />,
  table: ({ children }) => (
    <div className="mb-6 overflow-x-auto">
      <table className="min-w-full divide-y divide-border">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="bg-muted px-4 py-2 text-left text-sm font-semibold text-foreground">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-t border-border px-4 py-2 text-sm text-muted-foreground">{children}</td>
  ),
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  em: ({ children }) => <em className="italic text-muted-foreground">{children}</em>,
}

/** Body of a blog post or learn page. */
export function Mdx({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeHighlight, rehypeSlug, [rehypeAutolinkHeadings, { behavior: "wrap" }]],
        },
      }}
    />
  )
}
