"use client";

import { useMemo, useState } from "react";
import type { PostMeta } from "@/content/types";
import { PostList } from "@/components/sections/Writing";

/**
 * Posts grouped by year, newest first. Tag pills appear only when posts have
 * tags; filtering is client-side so the route stays fully static.
 */
export function PostIndex({ posts }: { posts: PostMeta[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => Array.from(new Set(posts.flatMap((p) => p.tags))).sort(), [posts]);
  const filtered = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;

  const byYear = useMemo(() => {
    const groups = new Map<string, PostMeta[]>();
    for (const p of filtered) {
      const y = p.date.slice(0, 4);
      groups.set(y, [...(groups.get(y) ?? []), p]);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  return (
    <div className="mt-16">
      {tags.length ? (
        <div role="group" aria-label="Filter by tag" className="mb-12 flex flex-wrap gap-2">
          {[null, ...tags].map((t) => {
            const active = tag === t;
            return (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setTag(t)}
                className={`tag min-h-11 transition-colors duration-[160ms] ${
                  active ? "border-border-strong bg-surface-2 text-text" : "text-muted hover:text-text"
                }`}
              >
                {t ?? "All"}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex flex-col gap-16">
        {byYear.map(([year, list]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className="text-mono-sm mb-4 text-muted">
              {year}
            </h2>
            <PostList posts={list} reveal={false} />
          </section>
        ))}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {tag ? `${filtered.length} posts tagged ${tag}` : ""}
      </p>
    </div>
  );
}
