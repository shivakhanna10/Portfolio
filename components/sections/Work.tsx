import Link from "next/link";
import { site } from "@/content/site";
import { featuredProjects, projectYearRange } from "@/lib/site";
import { assetExists } from "@/lib/assets";
import { projectAccentVars } from "@/lib/color";
import { WorkShowcase, type ShowcaseProject } from "@/components/work/WorkShowcase";

export function Work({ index }: { index: string }) {
  const projects: ShowcaseProject[] = featuredProjects.map((p) => ({
    slug: p.slug,
    title: p.title,
    kind: p.kind ?? p.role,
    year: p.year,
    summary: p.summary,
    outcome: p.outcome,
    stack: p.stack,
    accent: p.accent,
    accentVars: projectAccentVars(p.accent),
    cover: assetExists(p.cover) ? p.cover : null,
    coverAlt: p.coverAlt ?? `${p.title}, home page`,
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
  }));
  const { earliest, latest } = projectYearRange(featuredProjects);
  const live = projects.filter((p) => p.liveUrl).length;

  return (
    <section id="work" aria-labelledby="work-title" className="section-pad relative">
      <div className="container-site flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="reveal eyebrow mb-6">{index} / Work</p>
          <h2 id="work-title" className="reveal text-display-lg">
            Selected <em className="display-italic text-accent-text">work</em>
          </h2>
        </div>
        <p className="reveal max-w-[36ch] text-muted lg:text-right" style={{ "--i": 1 } as React.CSSProperties}>
          Client builds, internship work and products of my own, {earliest}–{latest}. {live} of {projects.length} are live in production.
        </p>
      </div>

      <div className="mt-12 lg:mt-16">
        <WorkShowcase projects={projects} />
      </div>

      {/* Every project as a plain link list: for crawlers, no-JS visitors and screen readers. */}
      <nav aria-label="All projects" className="sr-only">
        <ul>
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/work/${p.slug}`}>
                {p.title}: {p.summary}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-site mt-12">
        <a href={site.socials.github} target="_blank" rel="noopener noreferrer" className="link-muted inline-flex items-center gap-2 text-sm">
          More experiments and hackathon builds on github.com/{site.socials.github.split("/").pop()} <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </section>
  );
}
