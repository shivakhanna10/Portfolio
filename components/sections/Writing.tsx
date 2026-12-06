import Link from "next/link";
import type { PostMeta } from "@/content/types";
import { formatPostDate } from "@/lib/dates";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Writing({ index, posts }: { index: string; posts: PostMeta[] }) {
  return (
    <section id="writing" aria-labelledby="writing-title" className="section-pad hairline">
      <div className="container-site">
        <SectionHeader
          id="writing-title"
          index={index}
          label="Writing"
          title="Recent notes"
          italic="notes"
          aside={
            <Link href="/writing" className="link inline-flex min-h-11 items-center font-medium text-text">
              All posts&nbsp;<span aria-hidden="true">→</span>
            </Link>
          }
        />
        <PostList posts={posts.slice(0, 3)} />
      </div>
    </section>
  );
}

/** Shared by the home section and the /writing index. */
export function PostList({ posts, reveal = true }: { posts: PostMeta[]; reveal?: boolean }) {
  return (
    <ul className="border-t border-border">
      {posts.map((post, i) => (
        <li key={post.slug} className={reveal ? "reveal" : undefined} style={{ "--i": i } as React.CSSProperties}>
          <Link href={`/writing/${post.slug}`} className="post-row grid-site items-baseline gap-y-2 border-b border-border py-8">
            <time dateTime={post.date} className="col-span-full text-mono-sm text-muted sm:col-span-1 lg:col-span-2">
              {formatPostDate(post.date)}
            </time>
            <span className="col-span-full flex items-baseline gap-3 sm:col-span-4 lg:col-span-8">
              <span className="post-title text-display-md block">{post.title}</span>
              <span aria-hidden="true" className="post-arrow text-[24px] text-accent-text">
                →
              </span>
            </span>
            <span className="col-span-full text-mono-sm text-muted sm:col-span-1 sm:text-right lg:col-span-2">
              {post.readingTime} min read
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
