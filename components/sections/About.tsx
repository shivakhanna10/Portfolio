import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";
import { site } from "@/content/site";
import { assetExists } from "@/lib/assets";
import { yearsSince } from "@/lib/dates";
import { initials } from "@/lib/site";
import { SITE_ACCENT } from "@/lib/color";
import { Placeholder } from "@/components/ui/Placeholder";
import { StatCounter } from "./StatCounter";
import { ScrubText } from "./ScrubText";
import { TiltCard } from "./TiltCard";

// The first of these that exists in public/ is used; otherwise an initials placeholder.
const PORTRAIT_CANDIDATES = ["/portrait.jpg", "/portrait.jpeg", "/portrait.png", "/portrait.webp", "/portrait.avif"];

const STATEMENT =
  "I build products end to end: the schema, the API, the interface and the motion that makes it feel right. Four internships, an AI agent that checks its own sources, and an NGO that now runs its own website.";

export function About({ index, now }: { index: string; now: Date }) {
  const portrait = PORTRAIT_CANDIDATES.find((p) => assetExists(p));
  const resume = assetExists(site.resumeUrl) ? site.resumeUrl : null;
  const stats = site.stats.map((s) => ({
    label: s.label,
    suffix: s.suffix ?? "",
    value: s.value === "auto" ? yearsSince(site.careerStartYear, now) : s.value,
    sinceYear: s.value === "auto" ? site.careerStartYear : undefined,
  }));
  const currently = [
    { label: "Building", value: site.currently.building },
    { label: "Reading", value: site.currently.reading },
    { label: "Learning", value: site.currently.learning },
  ].filter((row) => row.value);

  return (
    <section id="about" aria-labelledby="about-title" className="section-pad">
      <div className="container-site">
        <p className="reveal eyebrow mb-10">{index} / About</p>
        <h2 id="about-title" className="sr-only">
          About {site.name}
        </h2>

        <ScrubText
          text={STATEMENT}
          accent={["end", "five", "ngo"]}
          className="max-w-[22ch] font-sans text-[clamp(32px,5.2vw,80px)] font-semibold leading-[1.02] tracking-[-0.045em]"
        />

        <div className="grid-site mt-24 gap-y-14 lg:mt-36">
          <div className="reveal col-span-full sm:col-span-4 lg:col-span-5">
            <TiltCard className="aspect-[4/5]">
              <div className="spotlight absolute inset-0 overflow-hidden rounded-[20px] border border-border bg-surface">
                <div
                  data-depth="1"
                  aria-hidden="true"
                  className="absolute inset-[-10%]"
                  style={{
                    background:
                      "radial-gradient(60% 50% at 55% 38%, color-mix(in oklab, var(--accent) 55%, transparent), transparent 70%), radial-gradient(40% 30% at 30% 80%, color-mix(in oklab, var(--accent-2) 30%, transparent), transparent 70%)",
                  }}
                />
                <div
                  data-depth="0.5"
                  aria-hidden="true"
                  className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,var(--border-strong)_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
                />
                <p
                  data-depth="1.5"
                  aria-hidden="true"
                  className="absolute left-5 top-5 font-sans text-[clamp(64px,9vw,140px)] font-semibold leading-none tracking-[-0.06em] text-text/[0.07]"
                >
                  {initials}
                </p>
                <div data-depth="2.5" className="absolute inset-x-0 bottom-0 top-[8%]">
                  {portrait ? (
                    <Image
                      src={portrait}
                      alt={`Portrait of ${site.name}`}
                      fill
                      sizes="(min-width: 1024px) 40vw, (min-width: 640px) 66vw, 100vw"
                      className="object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]"
                    />
                  ) : (
                    <Placeholder title={initials} accent={SITE_ACCENT} size="lg" />
                  )}
                </div>
                <div
                  data-depth="3"
                  className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-full border border-border bg-bg/70 px-4 py-2.5 text-sm backdrop-blur-md"
                >
                  <span className="font-medium">{site.name}</span>
                  <span className="text-mono-sm text-muted">{site.location.city}</span>
                </div>
              </div>
            </TiltCard>
          </div>

          <div className="col-span-full flex flex-col gap-12 lg:col-span-6 lg:col-start-7">
            <div className="reveal text-body-lg flex measure flex-col gap-6 text-muted" style={{ "--i": 1 } as React.CSSProperties}>
              {site.bio.map((paragraph, i) => (
                <p key={paragraph} className={i === 0 ? "text-text" : undefined}>
                  {paragraph}
                </p>
              ))}
            </div>

            {stats.length ? (
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-border bg-border sm:grid-cols-4">
                {stats.map((s, i) => (
                  <div key={s.label} className="reveal flex flex-col-reverse gap-2 bg-bg p-5" style={{ "--i": i + 2 } as React.CSSProperties}>
                    <dt className="text-mono-sm text-muted">{s.label}</dt>
                    <dd className="text-display-md">
                      <StatCounter value={s.value} suffix={s.suffix} sinceYear={s.sinceYear} />
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {currently.length ? (
              <div className="reveal card p-6 sm:p-8" style={{ "--i": 3 } as React.CSSProperties}>
                <h3 className="text-mono-sm mb-4 text-muted">Currently</h3>
                <dl className="divide-y divide-border">
                  {currently.map((row) => (
                    <div key={row.label} className="grid grid-cols-[96px_1fr] gap-4 py-3 first:pt-0 last:pb-0">
                      <dt className="text-mono-sm pt-[3px] text-muted">{row.label}</dt>
                      <dd className="text-[15px]">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <div className="reveal flex flex-wrap gap-3">
              <Link href="/resume" className="btn btn-primary btn-fx">
                View résumé <span className="arrow" aria-hidden="true">↗</span>
              </Link>
              {resume ? (
                <a href={resume} download className="btn btn-ghost">
                  <Download size={16} strokeWidth={1.5} aria-hidden="true" />
                  Download PDF
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
