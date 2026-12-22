import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  serverExternalPackages: ['@prisma/client', '@prisma/adapter-neon'],
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // MDX is read from disk at runtime for pages that were not prerendered.
  outputFileTracingIncludes: {
    '/*': ['./content/**/*'],
  },
  async redirects() {
    return [
      // The site moved to hasircioglu.dev; keep the value of old links.
      {
        source: '/:path*',
        has: [{ type: 'host', value: '(www\\.)?hasirciogluhq\\.com' }],
        destination: 'https://hasircioglu.dev/:path*',
        permanent: true,
      },
      // The biography exists in Turkish only.
      {
        source: '/:locale(en|ru)?/mustafa-hasircioglu-kimdir',
        destination: '/tr/mustafa-hasircioglu-kimdir',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      // Points agents to the plain-text profile without parsing any HTML.
      { source: '/:path*', headers: [{ key: 'Link', value: '</llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"' }] },
      { source: '/admin.html', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
};

export default createNextIntlPlugin()(nextConfig);
