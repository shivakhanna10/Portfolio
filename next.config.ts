import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // A portfolio is mostly first-time visitors, and Tailwind keeps the CSS small
    // (~11kB gzipped), so inlining it removes a render-blocking request where it
    // matters most (FCP/LCP on a cold mobile load).
    inlineCss: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Case studies and posts live in content/**/*.mdx and are compiled at build time.
// Turbopack needs plugins by name (options must be JSON-serialisable).
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
    rehypePlugins: [
      "rehype-slug",
      [
        "@shikijs/rehype",
        {
          // Both themes are emitted as CSS variables; globals.css picks one per [data-theme].
          themes: { light: "github-light", dark: "github-dark-dimmed" },
          defaultColor: false,
          langs: ["ts", "tsx", "js", "jsx", "css", "bash", "json", "sql", "mdx", "diff"],
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
