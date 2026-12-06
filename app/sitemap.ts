import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { getPosts } from "@/lib/content";

// Dates come from content (project year, post date), never the clock, so the
// sitemap stays deterministic and prerendered.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const latestYear = Math.max(...site.projects.map((p) => p.year), 0);
  const latest = posts[0]?.date ?? (latestYear ? `${latestYear}-01-01` : undefined);

  return [
    { url: site.url, lastModified: latest, changeFrequency: "monthly", priority: 1 },
    ...site.projects.map((p) => ({
      url: `${site.url}/work/${p.slug}`,
      lastModified: `${p.year}-01-01`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    ...(posts.length
      ? [
          { url: `${site.url}/writing`, lastModified: posts[0]!.date, changeFrequency: "weekly" as const, priority: 0.7 },
          ...posts.map((p) => ({
            url: `${site.url}/writing/${p.slug}`,
            lastModified: p.date,
            changeFrequency: "yearly" as const,
            priority: 0.6,
          })),
        ]
      : []),
  ];
}
