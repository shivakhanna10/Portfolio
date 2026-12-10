import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { site } from "@/content/site";
import { getCaseStudy } from "@/lib/content";
import { assetExists } from "@/lib/assets";
import { projectAccentVars } from "@/lib/color";
import { getProject, nextProject } from "@/lib/site";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { CoverReveal } from "@/components/work/CoverReveal";
import { NextProject } from "@/components/work/NextProject";
import { Magnetic } from "@/components/ui/Magnetic";
import { ReadingProgress } from "@/components/writing/ReadingProgress";
import { TableOfContents } from "@/components/writing/TableOfContents";

// Sentinel keeps the build valid if site.projects is ever emptied
// (generateStaticParams must return at least one entry); it renders a 404.
const EMPTY = "__none__";

export function generateStaticParams() {
  return site.projects.length ? site.projects.map((p) => ({ slug: p.slug })) : [{ slug: EMPTY }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const description = getCaseStudy(slug)?.description ?? project.summary;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "article", title: project.title, description, url: `/work/${slug}` },
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
const hostOf = (url?: string) => (url ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "");

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const study = getCaseStudy(slug);
  // Missing MDX is fine: the page renders from site.ts alone.
  const Content: ComponentType | null = study
    ? ((await import(`@/content/work/${slug}.mdx`)) as { default: ComponentType }).default
    : null;
  const hasCover = assetExists(project.cover);
  const next = nextProject(slug);
  const position = site.projects.findIndex((p) => p.slug === slug) + 1;
  const host = hostOf(project.liveUrl) || hostOf(project.repoUrl) || `${slug}.app`;
  const toc = study?.toc ?? [];

  const facts = [
    { label: "Role", value: project.role },
    { label: "Client", value: project.client },
    { label: "Year", value: String(project.year) },
    { label: "Read", value: study ? `${study.readingTime} min` : "2 min" },
  ];

  return (
    <div className="project-accent" style={projectAccentVars(project.accent) as React.CSSProperties}>
      <ReadingProgress />
      <article>
        {/* ── Opening: the project's colour glows behind the title ── */}
        <header className="cs-hero relative isolate overflow-hidden">
          <div aria-hidden="true" className="cs-glow" />
          <div aria-hidden="true" className="dot-grid-static dot-grid-mask absolute inset-0 -z-10 opacity-40" />

          <div className="container-site pb-14 pt-32 lg:pb-20 lg:pt-44">
            <div className="flex items-center justify-between gap-6 text-mono-sm text-muted">
              <Link href="/#work" className="link-muted inline-flex min-h-11 items-center gap-2">
                <span aria-hidden="true">←</span> Selected work
              </Link>
              <span className="tabular-nums">
                Case study {pad(position)} <span className="opacity-50">/ {pad(site.projects.length)}</span>
              </span>
            </div>

            <p className="cs-rise mt-10 flex items-center gap-3 text-mono-sm" style={{ "--d": "0ms" } as React.CSSProperties}>
              <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
              <span className="text-accent-text">{project.kind ?? project.role}</span>
              <span className="text-muted" aria-hidden="true">
                ·
              </span>
              <span className="text-muted">{project.year}</span>
            </p>

            <h1 className="cs-title mt-5">
              {project.title.split(" ").map((word, i) => (
                <span key={`${word}-${i}`} className="cs-word">
                  <span style={{ "--d": `${80 + i * 70}ms` } as React.CSSProperties}>{word}</span>{" "}
                </span>
              ))}
            </h1>

            <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end">
              <div className="cs-rise lg:col-span-7" style={{ "--d": "260ms" } as React.CSSProperties}>
                <p className="text-body-lg max-w-[56ch] text-muted">{project.summary}</p>
                {project.liveUrl || project.repoUrl ? (
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    {project.liveUrl ? (
                      <Magnetic className="flex sm:inline-flex">
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-fx w-full sm:w-auto">
                          Visit live site <span className="arrow" aria-hidden="true">↗</span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </Magnetic>
                    ) : null}
                    {project.repoUrl ? (
                      <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full sm:w-auto">
                        View source <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <figure className="cs-outcome cs-rise lg:col-span-5" style={{ "--d": "360ms" } as React.CSSProperties}>
                <figcaption className="text-mono-sm text-muted">The result</figcaption>
                <blockquote className="cs-outcome-text mt-4">
                  <span aria-hidden="true" className="cs-quote">
                    “
                  </span>
                  {project.outcome}.
                </blockquote>
              </figure>
            </div>
          </div>
        </header>

        {/* ── Facts strip ── */}
        <div className="container-site">
          <dl className="cs-facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-mono-sm text-muted">{f.label}</dt>
                <dd className="mt-2 text-[15px] leading-snug">{f.value}</dd>
              </div>
            ))}
            <div className="col-span-2 lg:col-span-4">
              <dt className="text-mono-sm text-muted">Stack</dt>
              <dd className="mt-3">
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <li key={tech} className="tag tag-sm">
                      {tech}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>

        {/* ── The product, in a browser window ── */}
        <div className="container-site mt-14 lg:mt-20">
          <CoverReveal className="cs-cover relative">
            <div aria-hidden="true" className="cs-cover-glow" />
            <div className="browser-frame">
              <div className="browser-bar" aria-hidden="true">
                <span className="browser-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="browser-url">
                  <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
                    <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v7h-9z" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                  {host}
                </span>
                <span className="browser-badge">{project.liveUrl ? "Live" : "Source"}</span>
              </div>
              <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                <ProjectCover project={project} hasCover={hasCover} sizes="(min-width: 1280px) 1184px, 100vw" priority size="lg" />
              </div>
            </div>
            {project.coverAlt ? <p className="text-mono-sm mt-4 text-center text-muted">{project.coverAlt}</p> : null}
          </CoverReveal>
        </div>

        {/* ── The write-up, with a contents rail on wide screens ── */}
        <div className="container-site section-pad">
          <div className="relative">
            {toc.length ? <TableOfContents items={toc} /> : null}
            {Content ? (
              <div className="prose cs-prose">
                <Content />
              </div>
            ) : (
              <div className="prose">
                <aside className="card px-6 py-5 sm:px-8 sm:py-6">
                  <p className="text-mono-sm mb-2 text-accent-text">Full case study coming soon</p>
                  <p className="m-0">
                    The long version of this project is still being written. In short: {project.summary.charAt(0).toLowerCase()}
                    {project.summary.slice(1)} The result: {project.outcome.charAt(0).toLowerCase()}
                    {project.outcome.slice(1)}.
                  </p>
                </aside>
              </div>
            )}
          </div>

          {project.liveUrl || project.repoUrl ? (
            <div className="cs-endcard mx-auto mt-20 max-w-[68ch]">
              <p className="text-mono-sm text-muted">See it for yourself</p>
              <p className="mt-3 text-[clamp(22px,2.4vw,30px)] font-medium leading-tight tracking-[-0.02em]">
                {project.title} is {project.liveUrl ? "live" : "open source"}.{" "}
                <span className="text-muted">{project.liveUrl ? "Click around the real thing." : "Read the code."}</span>
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-fx">
                    Open the live site <span className="arrow" aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    GitHub <span aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </article>

      {next ? <NextProject project={next} hasCover={assetExists(next.cover)} /> : null}
    </div>
  );
}
