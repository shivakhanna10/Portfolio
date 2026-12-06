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

  const meta = [
    { label: "Role", value: project.role },
    { label: "Client", value: project.client },
    { label: "Year", value: String(project.year) },
    { label: "Stack", value: project.stack.join(", ") },
  ];

  return (
    <div className="project-accent" style={projectAccentVars(project.accent) as React.CSSProperties}>
      <article>
        <header className="container-site pb-16 pt-36 lg:pb-24 lg:pt-48">
          <Link href="/#work" className="link-muted text-mono-sm inline-flex min-h-11 items-center gap-2">
            <span aria-hidden="true">←</span> Selected work
          </Link>
          <h1 className="text-display-xl mt-6">{project.title}</h1>
          <p className="text-body-lg measure mt-8 text-muted">{project.summary}</p>
          <p className="mt-6 text-[17px] font-medium">
            {project.outcome} <span className="text-accent-text" aria-hidden="true">↗</span>
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-x-[var(--col-gap)] gap-y-8 border-t border-border pt-8 lg:grid-cols-4">
            {meta.map((m) => (
              <div key={m.label}>
                <dt className="text-mono-sm text-muted">{m.label}</dt>
                <dd className="mt-2 text-[15px]">{m.value}</dd>
              </div>
            ))}
          </dl>

          {project.liveUrl || project.repoUrl ? (
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              {project.liveUrl ? (
                <Magnetic className="flex sm:inline-flex">
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full sm:w-auto">
                    Visit live site <span aria-hidden="true">↗</span>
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
        </header>

        <div className="container-site">
          <CoverReveal>
            <ProjectCover project={project} hasCover={hasCover} sizes="(min-width: 1280px) 1184px, 100vw" priority size="lg" />
          </CoverReveal>
        </div>

        <div className="container-site section-pad">
          {Content ? (
            <div className="prose">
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
      </article>

      {next ? <NextProject project={next} hasCover={assetExists(next.cover)} /> : null}
    </div>
  );
}
