import Link from "next/link";
import { site } from "@/content/site";
import { regionCode } from "@/lib/region";
import { LocalTime } from "@/components/ui/LocalTime";
import { Magnetic } from "@/components/ui/Magnetic";
import { HeroMotion, HeroStage, ScrollCue } from "./HeroClient";

/** Splits a word into masked characters for the entrance; screen readers get the h1's label. */
function Chars({ word, offset }: { word: string; offset: number }) {
  return (
    <>
      {word.split("").map((c, i) => (
        <span key={i} className="hero-char-mask">
          <span className="hero-char" style={{ "--ci": offset + i } as React.CSSProperties}>
            {c}
          </span>
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const [first = site.name, ...rest] = site.name.split(/\s+/).filter(Boolean);
  const last = rest.join(" ");
  const country = regionCode(site.location.country) ?? site.location.country;
  const apps = site.stats.find((s) => /production/i.test(s.label))?.value;
  const facts = [
    apps ? `${apps} apps in production` : null,
    `${site.experience.filter((e) => e.type === "Internship").length} internships`,
    site.experience.some((e) => e.type === "Freelance") ? "Freelance client work" : null,
    "2× SIH finalist",
  ].filter(Boolean) as string[];

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <HeroStage />

      <HeroMotion>
        <div className="container-site relative flex min-h-[100svh] flex-col justify-between pb-[clamp(28px,5svh,64px)] pt-28 lg:pt-32">
          <div className="hero-in flex flex-col gap-2 text-mono-sm text-muted sm:flex-row sm:items-baseline sm:justify-between">
            <p className="eyebrow">{site.role}</p>
            <p>
              <span aria-hidden="true">
                {site.location.city}, {country} · <LocalTime timeZone={site.location.timezone} />
              </span>
              <span className="sr-only">
                Based in {site.location.city}, {site.location.country}
              </span>
            </p>
          </div>

          <div>
            <p className="hero-in mb-6 inline-flex min-h-10 items-center gap-3 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-text backdrop-blur-md">
              {site.availability.open ? (
                <span className="pulse-dot" aria-hidden="true" />
              ) : (
                <span className="size-2 flex-none rounded-full bg-muted" aria-hidden="true" />
              )}
              {site.availability.open ? site.availability.label : "Currently booked"}
            </p>

            <h1
              id="hero-title"
              aria-label={site.name}
              className="font-sans font-semibold leading-[0.86] tracking-[-0.06em]"
              style={{ fontSize: "clamp(68px, 15.5vw, 248px)" }}
            >
              <span aria-hidden="true" className="block">
                <Chars word={first} offset={0} />
              </span>
              {last ? (
                <span aria-hidden="true" className="block pl-[0.04em] font-normal tracking-[-0.03em] display-italic">
                  <Chars word={last} offset={first.length} />
                  <span className="hero-char-mask">
                    <span className="hero-char text-accent" style={{ "--ci": first.length + last.length } as React.CSSProperties}>
                      .
                    </span>
                  </span>
                </span>
              ) : null}
            </h1>

            <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end">
              <p className="hero-in text-body-lg max-w-[40ch] text-muted lg:col-span-5">{site.tagline}</p>

              <div className="hero-in flex flex-wrap items-center gap-3 lg:col-span-4">
                <Magnetic>
                  <Link href="/#work" className="btn btn-primary btn-fx" data-cursor="">
                    See selected work <span className="arrow" aria-hidden="true">↗</span>
                  </Link>
                </Magnetic>
                <Link href="/resume" className="btn btn-ghost">
                  Résumé
                </Link>
              </div>

              <div className="hero-in hidden items-end justify-end lg:col-span-3 lg:flex">
                <ScrollCue />
              </div>
            </div>

            <ul className="hero-in mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-5 text-mono-sm text-muted">
              {facts.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1 rounded-full bg-accent" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </HeroMotion>
    </section>
  );
}
