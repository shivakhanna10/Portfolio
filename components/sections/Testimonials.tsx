import Image from "next/image";
import { site } from "@/content/site";
import { assetExists } from "@/lib/assets";
import { initialsOf } from "@/lib/site";
import { SectionHeader } from "@/components/ui/SectionHeader";

// No carousel: every testimonial is visible without interaction.
export function Testimonials({ index }: { index: string }) {
  const items = site.testimonials;
  const single = items.length === 1;

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="section-pad hairline">
      <div className="container-site">
        <SectionHeader id="testimonials-title" index={index} label="Kind words" title="What people say" italic="people" />

        <ul className={single ? "mx-auto max-w-[880px]" : "grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-x-[var(--col-gap)]"}>
          {items.map((t, i) => (
            <li key={t.name} className="reveal" style={{ "--i": i } as React.CSSProperties}>
              <figure className={`flex h-full flex-col ${single ? "items-center text-center" : ""}`}>
                <span
                  aria-hidden="true"
                  className="-mb-6 block font-display text-[96px] leading-none text-accent-text lg:text-[120px]"
                >
                  “
                </span>
                <blockquote
                  className="font-display text-text"
                  style={{ fontSize: "clamp(24px, 2.6vw, 34px)", lineHeight: 1.3, letterSpacing: "-0.01em" }}
                >
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <Avatar name={t.name} src={t.avatar} />
                  <span className="flex flex-col gap-1 text-left">
                    <span className="text-[15px] font-medium">{t.name}</span>
                    <span className="text-mono-sm text-muted">{t.title}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Avatar({ name, src }: { name: string; src?: string }) {
  if (assetExists(src)) {
    return <Image src={src} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />;
  }
  return (
    <span
      aria-hidden="true"
      className="grid size-10 flex-none place-items-center rounded-full bg-surface-2 font-mono text-[12px] tracking-[0.04em] text-muted"
    >
      {initialsOf(name)}
    </span>
  );
}
