"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WarpCarousel, meshFromAccent, type WarpCard } from "./WarpCarousel";

export interface ShowcaseProject {
  slug: string;
  title: string;
  kind: string;
  year: number;
  summary: string;
  outcome: string;
  stack: string[];
  accent: string;
  cover: string | null;
  liveUrl?: string;
  repoUrl?: string;
}

const hostOf = (url?: string) => (url ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "");
const pad = (n: number) => String(n).padStart(2, "0");

/** The optimised (WebP/AVIF, ~1080px) version of a public image, same origin so the canvas stays untainted. */
const optimised = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;

/* The stage paints its own background, so it follows the page's --bg through theme switches. */
const subscribeTheme = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => mo.disconnect();
};
const readBg = () => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#08080a";
const readFont = () => getComputedStyle(document.body).fontFamily;
const noopSubscribe = () => () => {};

export function WorkShowcase({ projects }: { projects: ShowcaseProject[] }) {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [near, setNear] = useState(false);
  const bg = useSyncExternalStore(subscribeTheme, readBg, () => "#08080a");
  const font = useSyncExternalStore(noopSubscribe, readFont, () => "");

  // mount the WebGL stage (and fetch the screenshots) only when the section is close
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cards = useMemo<WarpCard[]>(
    () =>
      projects.map((p, i) => ({
        title: `${p.title}\n${p.kind} · ${p.year}`,
        value: "",
        detail: "shot",
        index: pad(i + 1),
        image: p.cover ? optimised(p.cover) : undefined,
        meta: p.stack.slice(0, 4).join(" · "),
        footer: hostOf(p.liveUrl) || hostOf(p.repoUrl),
        badge: p.liveUrl ? "Live" : undefined,
        accent: p.accent,
        glow: p.accent,
        mesh: meshFromAccent(p.accent, i),
      })),
    [projects],
  );

  const p = projects[index];
  const go = (d: number) => setIndex((i) => (i + d + projects.length) % projects.length);

  return (
    <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative overflow-hidden">
        <div
          ref={stageRef}
          data-cursor="Drag"
          className="relative left-1/2 h-[500px] w-[max(100%,620px)] -translate-x-1/2 sm:aspect-[18/11] sm:h-[min(74svh,640px)] sm:w-auto sm:max-w-full"
          style={{ maskImage: "linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)" }}
        >
          {near && font ? (
            <WarpCarousel
              cards={cards}
              index={index}
              onIndexChange={setIndex}
              onActivate={(i) => router.push(`/work/${projects[i].slug}`)}
              autoplay={!paused}
              interval={4.8}
              step={1}
              background={bg}
              font={font}
              ariaLabel="Selected projects. Use the arrow keys to turn, Enter to open."
              style={{ minHeight: 0, aspectRatio: "auto" }}
            />
          ) : null}
        </div>
      </div>

      <div className="container-site mt-6 grid gap-8 lg:mt-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div key={p.slug} className="showcase-in" aria-live="polite">
          <p className="flex items-center gap-3 text-mono-sm text-muted">
            <span className="tabular-nums">{pad(index + 1)}</span>
            <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
            <span style={{ color: p.accent }}>{p.kind}</span>
            <span aria-hidden="true">·</span>
            <span>{p.year}</span>
          </p>
          <h3 className="text-display-md mt-3">
            <Link href={`/work/${p.slug}`} className="transition-colors hover:text-accent-text">
              {p.title}
            </Link>
          </h3>
          <p className="mt-3 max-w-[60ch] text-muted">
            {p.summary} <span className="text-text">{p.outcome}.</span>
          </p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Stack">
            {p.stack.slice(0, 6).map((tech) => (
              <li key={tech} className="tag tag-sm">
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-5 lg:items-end">
          <div className="flex flex-wrap gap-3">
            <Link href={`/work/${p.slug}`} className="btn btn-primary btn-fx">
              Case study <span aria-hidden="true">→</span>
            </Link>
            {p.liveUrl ? (
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Live <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
            {p.repoUrl ? (
              <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                GitHub <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border border-border-strong transition-colors hover:bg-text hover:text-bg" aria-label="Previous project">
              ←
            </button>
            <ol className="flex items-center gap-2" aria-label="Projects">
              {projects.map((q, i) => (
                <li key={q.slug}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`${q.title}${i === index ? " (showing)" : ""}`}
                    aria-current={i === index ? "true" : undefined}
                    className="block h-1.5 rounded-full transition-[width,background-color] duration-500"
                    style={{ width: i === index ? 28 : 8, background: i === index ? q.accent : "var(--border-strong)" }}
                  />
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border border-border-strong transition-colors hover:bg-text hover:text-bg" aria-label="Next project">
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
