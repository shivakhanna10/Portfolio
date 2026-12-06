import { site } from "@/content/site";
import { formatDuration, roleDateLabels } from "@/lib/dates";
import { TimelineFill } from "./TimelineFill";

export function Experience({ index, now }: { index: string; now: Date }) {
  const edu = site.education[0];
  const internshipCount = site.experience.filter((j) => j.type === "Internship").length;
  const internships = ["no", "one", "two", "three", "four", "five", "six"][internshipCount] ?? String(internshipCount);

  return (
    <section id="experience" aria-labelledby="experience-title" className="section-pad">
      <div className="container-site grid-site gap-y-14">
        <header className="col-span-full lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="reveal eyebrow mb-6">{index} / Experience</p>
            <h2 id="experience-title" className="reveal text-display-lg">
              Where I&rsquo;ve <em className="display-italic text-accent-text">worked</em>
            </h2>
            <p className="reveal mt-6 max-w-[34ch] text-muted" style={{ "--i": 1 } as React.CSSProperties}>
              Freelance client work and {internships} internships across product teams in Indore and New Delhi.
            </p>
            {edu ? (
              <div className="reveal spotlight lift card mt-10 p-6" style={{ "--i": 2 } as React.CSSProperties}>
                <p className="text-mono-sm text-muted">Education</p>
                <p className="mt-3 text-[17px] font-medium leading-snug">{edu.degree}</p>
                <p className="mt-1 text-[15px] text-muted">
                  {edu.school.replace(/ \(.*\)$/, "")}, {edu.location}
                </p>
                <p className="mt-4 font-mono text-sm tabular-nums text-accent-text">
                  {edu.start} — {edu.end}
                  {edu.grade ? <span className="ml-3 text-muted">· {edu.grade}</span> : null}
                </p>
              </div>
            ) : null}
          </div>
        </header>

        <div className="col-span-full lg:col-span-7 lg:col-start-6">
          <TimelineFill>
            <ol className="flex flex-col gap-6 pl-8 sm:pl-10">
              {site.experience.map((job, i) => {
                const dates = roleDateLabels(job.start, job.end);
                return (
                  <li key={`${job.company}-${job.start}`} className="reveal relative" style={{ "--i": i } as React.CSSProperties}>
                    <span
                      aria-hidden="true"
                      className={`absolute -left-8 top-8 size-[11px] -translate-x-[5px] rounded-full border sm:-left-10 ${
                        job.end ? "border-border-strong bg-bg" : "border-accent bg-accent shadow-[0_0_0_6px_color-mix(in_oklab,var(--accent)_22%,transparent)]"
                      }`}
                    />
                    <article className="spotlight lift card p-6 sm:p-8">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-mono-sm text-muted">
                          <time dateTime={job.start}>{dates.start}</time>
                          {" — "}
                          {job.end ? <time dateTime={job.end}>{dates.end}</time> : <span className="text-success">Now</span>}
                          <span className="ml-2 normal-case tracking-normal">· {formatDuration(job.start, job.end, now)}</span>
                        </p>
                        {job.type ? (
                          <span
                            className={`rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] ${
                              job.type === "Freelance" ? "border-accent/50 text-accent-text" : "border-border-strong text-muted"
                            }`}
                          >
                            {job.type}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-4 text-[clamp(22px,2.2vw,28px)] font-semibold leading-tight tracking-[-0.025em]">{job.role}</h3>
                      <p className="mt-1 text-muted">
                        {job.company}
                        {job.location ? ` · ${job.location}` : null}
                      </p>
                      {job.highlights.length ? (
                        <ul className="mt-6 flex flex-col gap-2.5 border-t border-border pt-6 text-[15px]">
                          {job.highlights.map((h) => (
                            <li key={h} className="flex gap-3">
                              <span aria-hidden="true" className="mt-[0.6em] size-1 flex-none rounded-full bg-accent" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  </li>
                );
              })}
            </ol>
          </TimelineFill>
        </div>
      </div>
    </section>
  );
}
