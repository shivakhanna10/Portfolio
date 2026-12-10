// Loads MDX frontmatter for listings, reading time and tables of contents.
// MDX bodies themselves are compiled at build time by @next/mdx and imported
// as modules by the route that renders them.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { z } from "zod";
import type { PostMeta, TocItem } from "@/content/types";

const CONTENT_DIR = join(process.cwd(), "content");
const WORDS_PER_MINUTE = 230;

// gray-matter turns unquoted YAML dates into Date objects; accept both forms.
const isoDate = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.date()])
  .transform((d) => (d instanceof Date ? d.toISOString().slice(0, 10) : d));

const postSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: isoDate,
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

// Case-study frontmatter is optional: the page can render from site.ts alone.
const workSchema = z
  .object({
    description: z.string().optional(),
  })
  .default({});

function readSource(dir: "work" | "writing", slug: string): { data: unknown; body: string } | null {
  if (slug.startsWith("_")) return null;
  const file = join(CONTENT_DIR, dir, `${slug}.mdx`);
  if (!existsSync(file)) return null;
  const { data, content } = matter(readFileSync(file, "utf8"));
  return { data, body: content };
}

function listSlugs(dir: "work" | "writing"): string[] {
  const path = join(CONTENT_DIR, dir);
  if (!existsSync(path)) return [];
  // "_"-prefixed files (e.g. _template.mdx) are starters, never published. They
  // also keep the MDX import context non-empty when every real file is deleted.
  return readdirSync(path)
    .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

function stripCode(body: string): string {
  return body.replace(/```[\s\S]*?```/g, " ");
}

export function readingTime(body: string): number {
  // Code counts too: people read it. JSX tags and markdown syntax do not.
  const words = body
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`\[\]()-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** H2/H3 outline with ids that match rehype-slug's output. */
export function extractToc(body: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  for (const line of stripCode(body).split("\n")) {
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const text = match[2]
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_]/g, "");
    items.push({ id: slugger.slug(text), text, depth: match[1].length as 2 | 3 });
  }
  return items;
}

function parsePost(slug: string): (PostMeta & { body: string }) | null {
  const source = readSource("writing", slug);
  if (!source) return null;
  const result = postSchema.safeParse(source.data);
  if (!result.success) {
    throw new Error(`Invalid frontmatter in content/writing/${slug}.mdx:\n${z.prettifyError(result.error)}`);
  }
  if (result.data.draft && process.env.NODE_ENV === "production") return null;
  const { title, description, date, tags } = result.data;
  return { slug, title, description, date, tags, readingTime: readingTime(source.body), body: source.body };
}

/** All published posts, newest first. */
export function getPosts(): PostMeta[] {
  return listSlugs("writing")
    .map(parsePost)
    .filter((p): p is PostMeta & { body: string } => p !== null)
    .map(({ slug, title, description, date, tags, readingTime }) => ({ slug, title, description, date, tags, readingTime }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): (PostMeta & { toc: TocItem[] }) | null {
  const post = parsePost(slug);
  if (!post) return null;
  const { body, ...meta } = post;
  return { ...meta, toc: extractToc(body) };
}

export function getCaseStudy(slug: string): { description?: string; readingTime: number; toc: TocItem[] } | null {
  const source = readSource("work", slug);
  if (!source) return null;
  const result = workSchema.safeParse(source.data);
  if (!result.success) {
    throw new Error(`Invalid frontmatter in content/work/${slug}.mdx:\n${z.prettifyError(result.error)}`);
  }
  return { ...result.data, readingTime: readingTime(source.body), toc: extractToc(source.body).filter((i) => i.depth === 2) };
}
