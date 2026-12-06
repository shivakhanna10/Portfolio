import { site } from "@/content/site";
import { getPosts } from "@/lib/content";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const rfc822 = (iso: string) => new Date(`${iso}T00:00:00Z`).toUTCString();

// Reads content with sync fs and derives every date from post frontmatter, so
// this handler has no uncached or request data and is prerendered at build.
export function GET() {
  const posts = getPosts();
  const items = posts
    .map(
      (p) => `    <item>
      <title>${escape(p.title)}</title>
      <link>${site.url}/writing/${p.slug}</link>
      <guid isPermaLink="true">${site.url}/writing/${p.slug}</guid>
      <description>${escape(p.description)}</description>
      <pubDate>${rfc822(p.date)}</pubDate>
${p.tags.map((t) => `      <category>${escape(t)}</category>`).join("\n")}
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${site.name} · Writing`)}</title>
    <link>${site.url}/writing</link>
    <description>${escape(site.tagline)}</description>
    <language>en</language>
    <atom:link href="${site.url}/writing/rss.xml" rel="self" type="application/rss+xml" />
${posts[0] ? `    <lastBuildDate>${rfc822(posts[0].date)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
