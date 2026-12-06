import type { Metadata } from "next";
import { Download } from "lucide-react";
import { site } from "@/content/site";
import { assetExists } from "@/lib/assets";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = {
  title: "Résumé",
  description: `${site.name}, ${site.role}. Experience, projects, skills and education.`,
  alternates: { canonical: "/resume" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const month = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1]} ${y}`;
};
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function ResumePage() {
  const pdf = assetExists(site.resumeUrl) ? site.resumeUrl : null;
  const contacts = [
    { label: `${site.location.city}, ${site.location.country}` },
    { label: site.resume.phone, printOnly: true },
    { label: site.email, href: `mailto:${site.email}` },
    { label: bare(site.socials.linkedin), href: site.socials.linkedin },
    { label: bare(site.socials.github), href: site.socials.github },
    { label: bare(site.url), href: site.url },
  ].filter((c) => c.label);

  return (
    <div className="resume-shell container-site max-w-[1000px] pb-24 pt-32 lg:pt-40">
      <div className="no-print mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-4">Résumé</p>
          <h1 className="text-display-lg">
            Experience at a <em className="display-italic text-accent-text">glance</em>
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {pdf ? (
            <a href={pdf} download className="btn btn-primary btn-fx">
              <Download size={16} strokeWidth={1.5} aria-hidden="true" />
              Download PDF
            </a>
          ) : null}
          <PrintButton />
        </div>
      </div>

      <article className="resume-paper route-enter px-6 py-10 sm:px-14 sm:py-14 print:px-[15mm] print:py-0">
        <div className="flex flex-col gap-3 border-b-2 border-[#16161a] pb-5 print:gap-2 print:pb-3">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
            <h2 className="!m-0 !border-0 !p-0 font-sans !text-[30px] !font-semibold !normal-case !leading-none !tracking-[-0.03em] [word-spacing:0.08em] !text-[#16161a] print:!text-[24pt] print:!tracking-[-0.01em]">
              {site.name}
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#c2410c]">{site.role}</p>
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] r-muted print:gap-x-2 print:text-[8.4pt]">
            {contacts.map((c, i) => (
              <li key={c.label} className={`${c.printOnly ? "hidden print:flex" : "flex"} items-center gap-3 print:gap-2`}>
                {i > 0 ? <span aria-hidden="true" className="text-[#c9c6bf]">|</span> : null}
                {c.href ? <a href={c.href}>{c.label}</a> : <span>{c.label}</span>}
              </li>
            ))}
          </ul>
        </div>

        <section className="mt-6 print:mt-4">
          <h2>Summary</h2>
          <p>{site.resume.summary}</p>
        </section>

        <section className="mt-6 print:mt-4">
          <h2>Experience</h2>
          <div className="flex flex-col gap-4 print:gap-2.5">
            {site.experience.map((job) => (
              <article key={`${job.company}-${job.start}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-semibold">
                    {job.role} <span className="font-normal r-muted">· {job.company}
                      {job.location ? `, ${job.location}` : null}
                    </span>
                  </h3>
                  <p className="font-mono text-[11.5px] r-muted print:text-[8.5pt]">
                    {month(job.start)} – {job.end ? month(job.end) : "Present"}
                  </p>
                </div>
                <ul className="r-bullets mt-1.5 flex flex-col gap-1 print:mt-1 print:gap-0.5">
                  {job.highlights.map((h) => (
                    <li key={h}>{h}.</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-6 print:mt-4">
          <h2>Projects</h2>
          <div className="flex flex-col gap-4 print:gap-2.5">
            {site.projects.map((p) => (
              <article key={p.slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-semibold">
                    {p.title} <span className="font-normal r-muted">· {p.kind === "Client work" ? "Freelance client" : p.client}</span>
                  </h3>
                  <p className="flex gap-3 font-mono text-[11.5px] r-muted print:text-[8.5pt]">
                    {p.liveUrl ? <a href={p.liveUrl}>Live ↗</a> : null}
                    {p.repoUrl ? <a href={p.repoUrl}>GitHub ↗</a> : null}
                    <span>{p.year}</span>
                  </p>
                </div>
                <p className="mt-0.5 text-[12px] font-medium text-[#c2410c] print:text-[8.8pt]">{p.stack.join(" · ")}</p>
                <ul className="r-bullets mt-1.5 flex flex-col gap-1 print:mt-1 print:gap-0.5">
                  {(p.highlights ?? [p.summary]).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-6 print:mt-4">
          <h2>Skills</h2>
          <dl className="grid grid-cols-[150px_1fr] gap-x-4 gap-y-1 print:grid-cols-[34mm_1fr]">
            {Object.entries(site.toolbox).map(([group, tools]) => (
              <div key={group} className="contents">
                <dt className="font-semibold">{group}</dt>
                <dd className="r-muted">{tools.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-6 print:mt-4">
          <h2>Education</h2>
          {site.education.map((e) => (
            <div key={e.school} className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p>
                <span className="font-semibold">{e.degree}</span>
                <span className="r-muted"> · {e.school}, {e.location}</span>
              </p>
              <p className="font-mono text-[11.5px] r-muted print:text-[8.5pt]">
                {e.start} – {e.end}
                {e.grade ? ` · ${e.grade}` : null}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-6 print:mt-4">
          <h2>Achievements &amp; leadership</h2>
          <ul className="r-bullets flex flex-col gap-1 print:gap-0.5">
            {site.achievements.map((a) => (
              <li key={a.title}>
                <span className="font-semibold">{a.title}.</span> <span className="r-muted">{a.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
