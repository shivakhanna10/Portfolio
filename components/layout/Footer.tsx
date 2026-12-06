import Link from "next/link";
import { site } from "@/content/site";
import { socialLinks } from "@/lib/site";
import { LocalTime } from "@/components/ui/LocalTime";
import { BackToTop, CurrentYear } from "./FooterClient";

export function Footer({ buildYear }: { buildYear: number }) {
  return (
    <footer className="no-print relative overflow-hidden border-t border-border">
      <div className="container-site grid gap-12 pt-16 sm:grid-cols-3 lg:pt-24">
        <div>
          <p className="text-mono-sm text-muted">Say hello</p>
          <a href={`mailto:${site.email}`} className="link mt-4 inline-block text-[17px] font-medium">
            {site.email}
          </a>
        </div>
        <div>
          <p className="text-mono-sm text-muted">Elsewhere</p>
          <ul className="mt-4 flex flex-col gap-1">
            {socialLinks.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-muted inline-flex min-h-9 items-center text-[15px] font-medium">
                  {s.label}&nbsp;<span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <Link href="/resume" className="link-muted inline-flex min-h-9 items-center text-[15px] font-medium">
                Résumé
              </Link>
            </li>
          </ul>
        </div>
        <div className="sm:text-right">
          <p className="text-mono-sm text-muted">Local time</p>
          <p className="mt-4 text-[15px]">
            <span aria-hidden="true">
              {site.location.city} · <LocalTime timeZone={site.location.timezone} seconds={false} />
            </span>
            <span className="sr-only">
              Based in {site.location.city}, {site.location.country}
            </span>
          </p>
        </div>
      </div>

      <div className="container-site mt-16 flex flex-col gap-4 text-mono-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © <CurrentYear fallback={buildYear} /> {site.name}. Designed and built by hand.
        </p>
        <BackToTop />
      </div>

      {/* Decorative: the name set huge, clipped so only the top ~70% shows. */}
      <div aria-hidden="true" className="pointer-events-none mt-10 select-none overflow-hidden" style={{ height: "calc(clamp(56px, 14.2vw, 232px) * 0.72)" }}>
        <p
          className="container-site whitespace-nowrap bg-linear-to-b from-text to-transparent bg-clip-text font-sans font-semibold leading-[0.8] tracking-[-0.065em] text-transparent"
          style={{ fontSize: "clamp(56px, 14.2vw, 232px)" }}
        >
          {site.name}
        </p>
      </div>
    </footer>
  );
}
