"use client";

import { useRef } from "react";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ProjectCover } from "@/components/ui/ProjectCover";

export interface ShowcaseProject {
  slug: string;
  title: string;
  kind: string;
  year: number;
  summary: string;
  outcome: string;
  stack: string[];
  accent: `#${string}`;
  /** CSS variables from projectAccentVars, so each card wears its project's colour safely. */
  accentVars: Record<string, string>;
  cover: string | null;
  coverAlt: string;
  liveUrl?: string;
  repoUrl?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const hostOf = (url?: string) => (url ? url.replace(/^https?:\/\//, "").replace(/\/.*$/, "") : "");

/**
 * Selected work as a deck of large cards. On wide screens each card sticks under the
 * header and the next one slides over it; the cards underneath ease back and dim.
 */
export function WorkShowcase({ projects }: { projects: ShowcaseProject[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start start", "end end"] });

  return (
    <LazyMotion features={domAnimation}>
      <ol ref={listRef} className="work-deck container-site" aria-label="Selected projects">
        {projects.map((p, i) => (
          <WorkCard
            key={p.slug}
            project={p}
            index={i}
            total={projects.length}
            progress={scrollYProgress}
            still={!!reduceMotion}
          />
        ))}
      </ol>
    </LazyMotion>
  );
}

function WorkCard({
  project: p,
  index,
  total,
  progress,
  still,
}: {
  project: ShowcaseProject;
  index: number;
  total: number;
  progress: MotionValue<number>;
  still: boolean;
}) {
  // Card i is fully in front at i/total; after that, each card stacked over it pushes it back a little.
  const behind = total - 1 - index;
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, still ? 1 : 1 - behind * 0.035]);
  const shade = useTransform(progress, [start, 1], [0, still ? 0 : Math.min(0.5, behind * 0.14)]);
  const href = `/work/${p.slug}`;
  const extra = p.stack.length - 5;
  const host = hostOf(p.liveUrl);

  return (
    <li className="work-deck-item" style={{ "--i": index } as React.CSSProperties}>
      <m.article
        className="work-card project-accent"
        style={{ ...(p.accentVars as React.CSSProperties), scale }}
        data-cursor="View"
      >
        <div aria-hidden="true" className="work-card-glow" />

        <div className="work-card-body">
          <div className="work-card-top flex items-center justify-between gap-4 text-mono-sm">
            <span className="tabular-nums text-muted">
              {pad(index + 1)} <span className="opacity-50">/ {pad(total)}</span>
            </span>
            {p.liveUrl ? (
              <span className="work-live">
                <span aria-hidden="true" className="work-live-dot" /> Live
              </span>
            ) : (
              <span className="text-muted">Source</span>
            )}
          </div>

          <p className="mt-8 flex items-center gap-3 text-mono-sm lg:mt-auto">
            <span className="text-accent-text">{p.kind}</span>
            <span aria-hidden="true" className="text-muted">
              ·
            </span>
            <span className="text-muted">{p.year}</span>
          </p>

          <h3 className="work-card-title mt-3">
            {/* The title link stretches over the whole card; the buttons below sit above it. */}
            <Link href={href} className="work-card-link">
              {p.title}
            </Link>
          </h3>

          <p className="mt-4 max-w-[46ch] text-muted">{p.summary}</p>

          <p className="work-result mt-6">
            <span className="text-mono-sm block text-muted">Result</span>
            <span className="mt-1 block text-text">{p.outcome}.</span>
          </p>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
            {p.stack.slice(0, 5).map((tech) => (
              <li key={tech} className="tag tag-sm">
                {tech}
              </li>
            ))}
            {extra > 0 ? <li className="tag tag-sm text-muted">+{extra}</li> : null}
          </ul>

          <div className="work-card-actions mt-8 flex flex-wrap items-center gap-3">
            <span className="btn btn-primary btn-fx pointer-events-none" aria-hidden="true">
              Case study <span className="arrow">→</span>
            </span>
            {p.liveUrl ? (
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" data-cursor="Open">
                {host && host.length <= 20 ? host : "Live site"} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
            {p.repoUrl ? (
              <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" data-cursor="Open">
                GitHub <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="work-card-media" aria-hidden="true">
          <div className="work-shot">
            <div className="work-shot-bar">
              <span className="browser-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="work-shot-url">{host || hostOf(p.repoUrl) || `${p.slug}.app`}</span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
              <ProjectCover
                project={{ title: p.title, accent: p.accent, cover: p.cover ?? "" }}
                hasCover={!!p.cover}
                sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 92vw"
                size="lg"
              />
            </div>
          </div>
        </div>

        <m.div aria-hidden="true" className="work-card-shade" style={{ opacity: shade }} />
      </m.article>
    </li>
  );
}
