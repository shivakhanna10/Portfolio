import { site } from "@/content/site";
import { socialLinks } from "@/lib/site";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";

export function Contact({ index }: { index: string }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section-pad relative isolate overflow-hidden">
      {/* Ember glow rising from below the fold. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[40%] left-1/2 -z-10 aspect-square w-[min(1100px,140vw)] -translate-x-1/2 rounded-full opacity-60 blur-[90px]"
        style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 45%, transparent) 0%, transparent 62%)" }}
      />

      <div className="container-site">
        <p className="reveal eyebrow mb-8">{index} / Contact</p>

        <div className="grid-site gap-y-16">
          <div className="col-span-full lg:col-span-6">
            <h2
              id="contact-title"
              className="reveal font-sans font-semibold"
              style={{ fontSize: "clamp(52px, 8.6vw, 136px)", lineHeight: 0.9, letterSpacing: "-0.06em" }}
            >
              Let&rsquo;s build something <em className="display-italic text-gradient">good.</em>
            </h2>
            <div className="reveal mt-10 flex flex-col gap-5 lg:mt-14" style={{ "--i": 1 } as React.CSSProperties}>
              <CopyEmail email={site.email} />
              <p className="max-w-[44ch] text-muted">
                {site.availability.open ? site.availability.label : "Currently booked"}. Hiring for a role, or need a website
                for your business or NGO? I reply to every message within a day.
              </p>
              {socialLinks.length ? (
                <ul className="mt-2 flex flex-wrap gap-3">
                  {socialLinks.map((s) => (
                    <li key={s.key}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                        {s.label} <span className="arrow" aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="reveal col-span-full lg:col-span-6 lg:col-start-7" style={{ "--i": 2 } as React.CSSProperties}>
            <div className="card border-border-strong bg-surface/70 p-6 backdrop-blur-xl sm:p-10">
              <p className="text-mono-sm mb-6 text-muted">Send a message</p>
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
