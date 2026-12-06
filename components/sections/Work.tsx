import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { featuredProjects, projectYearRange } from "@/lib/site";
import { assetExists } from "@/lib/assets";
import { Placeholder } from "@/components/ui/Placeholder";
import { WorkGallery } from "./WorkGallery";

const hostOf = (url?: string) => (url ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "localhost:3000");

export function Work({ index }: { index: string }) {
  const projects = featuredProjects.map((p) => ({ ...p, hasCover: assetExists(p.cover) }));
  const { earliest, latest } = projectYearRange(projects);
  const total = String(projects.length).padStart(2, "0");
  const live = projects.filter((p) => p.liveUrl).length;

  return (
    <section id="work" aria-labelledby="work-title" className="relative">
      <WorkGallery total={projects.length}>
        <div className="container-site flex flex-col gap-6 pt-[var(--section-pad)] lg:flex-row lg:items-end lg:justify-between lg:pt-20">
          <div>
            <p className="reveal eyebrow mb-6">{index} / Work</p>
            <h2 id="work-title" className="reveal text-display-lg">
              Selected <em className="display-italic text-accent-text">work</em>
            </h2>
          </div>
          <div className="reveal flex items-end gap-8 text-muted lg:text-right" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="max-w-[34ch]">
              Client builds, internship work and products of my own, {earliest}–{latest}. {live} of {projects.length} are live in production.
            </p>
            <p className="hidden font-mono text-sm tabular-nums text-text lg:block" aria-hidden="true">
              <span data-work-count>01</span>
              <span className="text-muted"> / {total}</span>
            </p>
          </div>
        </div>

        <div className="container-site mt-12 lg:mt-10 lg:max-w-none lg:px-0">
          <ul data-work-track className="flex flex-col gap-16 lg:w-max lg:flex-row lg:gap-[3.5vw] lg:pl-[max(var(--gutter),calc((100vw_-_var(--container))/2_+_var(--gutter)))] lg:pr-[10vw]">
            {projects.map((p, i) => (
              <li key={p.slug} data-work-card className="reveal lg:w-[min(58vw,calc((100svh_-_480px)*1.6),880px)] lg:[transform-style:preserve-3d]">
                <Link
                  href={`/work/${p.slug}`}
                  data-cursor="View"
                  className="work-card group relative block"
                  style={{ "--card-accent": p.accent } as React.CSSProperties}
                >
                  <div className="work-glow" aria-hidden="true" />
                  <div className="browser">
                    <div className="browser-bar" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span className="browser-url">{hostOf(p.liveUrl)}</span>
                    </div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                      <div data-work-shot className="absolute inset-y-0 -left-[5%] w-[110%]">
                        <div className="work-shot absolute inset-0">
                          {p.hasCover ? (
                            <Image
                              src={p.cover}
                              alt={p.coverAlt ?? `${p.title}, home page`}
                              fill
                              sizes="(min-width: 1024px) 880px, 100vw"
                              className="object-cover object-top"
                            />
                          ) : (
                            <Placeholder title={p.title} accent={p.accent} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
                    <div>
                      <p className="flex items-center gap-3 text-mono-sm text-muted">
                        <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
                        <span style={{ color: p.accent }}>{p.kind ?? p.role}</span>
                        <span aria-hidden="true">·</span>
                        <span>{p.year}</span>
                      </p>
                      <h3 className="text-display-md mt-3 transition-transform duration-[420ms] ease-out-expo group-hover:translate-x-1.5">
                        {p.title}
                      </h3>
                      <p className="mt-2 max-w-[52ch] text-[15px] text-muted">{p.outcome}</p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="hidden size-12 place-items-center rounded-full border border-border-strong text-lg transition-[background-color,color,transform] duration-[420ms] ease-out-expo group-hover:-rotate-45 group-hover:bg-text group-hover:text-bg sm:grid"
                    >
                      →
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-2 lg:hidden" aria-label="Stack">
                    {p.stack.slice(0, 5).map((tech) => (
                      <li key={tech} className="tag tag-sm">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </Link>
              </li>
            ))}

            <li data-work-card className="reveal flex lg:w-[min(32vw,440px)]">
              <a
                href={site.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="spotlight lift card group flex w-full flex-col justify-between gap-10 p-8 lg:aspect-[3/4] lg:self-start"
              >
                <p className="text-mono-sm text-muted">More on GitHub</p>
                <p className="text-display-md">
                  Experiments, hackathon builds and <em className="display-italic text-accent-text">everything</em> else.
                </p>
                <span className="inline-flex items-center gap-2 font-medium">
                  github.com/{site.socials.github.split("/").pop()} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div className="container-site hidden pb-8 pt-6 lg:block" aria-hidden="true">
          <div className="h-px w-full bg-border">
            <div data-work-progress className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </WorkGallery>
      <div className="h-[var(--section-pad)] lg:hidden" />
    </section>
  );
}
