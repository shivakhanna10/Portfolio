import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { site } from "@/content/site";
import { getPost, getPosts } from "@/lib/content";
import { formatPostDate } from "@/lib/dates";
import { JsonLd } from "@/components/JsonLd";
import { ReadingProgress } from "@/components/writing/ReadingProgress";
import { TableOfContents } from "@/components/writing/TableOfContents";

// generateStaticParams must return at least one entry; with no posts this
// sentinel renders a 404 so deleting every post still builds.
const EMPTY = "__none__";

export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: EMPTY }];
}

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/writing/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/writing/${slug}`,
      publishedTime: post.date,
      authors: [site.name],
      tags: post.tags,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/writing/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { default: Content } = (await import(`@/content/writing/${slug}.mdx`)) as { default: ComponentType };

  return (
    <>
      <ReadingProgress />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          url: `${site.url}/writing/${slug}`,
          image: `${site.url}/writing/${slug}/opengraph-image`,
          keywords: post.tags.join(", "),
          author: { "@type": "Person", "@id": `${site.url}/#person`, name: site.name, url: site.url },
        }}
      />
      <article className="container-site pb-24 pt-36 lg:pb-40 lg:pt-48">
        <header className="mx-auto max-w-[68ch]">
          <Link href="/writing" className="link-muted text-mono-sm inline-flex min-h-11 items-center gap-2">
            <span aria-hidden="true">←</span> All writing
          </Link>
          <h1 className="text-display-lg mt-6">{post.title}</h1>
          <p className="text-mono-sm mt-8 text-muted">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.readingTime} min read
          </p>
        </header>

        <div className="relative mt-16 lg:mt-24">
          {post.toc.length ? <TableOfContents items={post.toc} /> : null}
          <div className="prose">
            <Content />
          </div>
        </div>
      </article>
    </>
  );
}
