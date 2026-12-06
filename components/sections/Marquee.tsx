"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/components/motion/gsap";

/**
 * Two rows of the toolbox scrolling in opposite directions. Their speed and
 * skew follow scroll velocity, so a fast flick makes the strip surge.
 */
export function Marquee({ rows }: { rows: string[][] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    const tracks = Array.from(el.querySelectorAll<HTMLElement>(".marquee-track"));

    const ctx = gsap.context(() => {
      const loops = tracks.map((track, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        gsap.set(track, { xPercent: dir === -1 ? 0 : -50 });
        return gsap.to(track, { xPercent: dir === -1 ? -50 : 0, duration: 48 + i * 8, ease: "none", repeat: -1 });
      });

      const skewTo = tracks.map((t) => gsap.quickTo(t, "skewX", { duration: 0.5, ease: "power3" }));
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          const boost = 1 + Math.min(Math.abs(v) / 400, 5);
          loops.forEach((l) => gsap.to(l, { timeScale: boost * (v < 0 ? -1 : 1), duration: 0.3, overwrite: true }));
          const skew = gsap.utils.clamp(-8, 8, v / -250);
          skewTo.forEach((q) => q(skew));
        },
        onLeave: () => loops.forEach((l) => l.timeScale(1)),
      });

      // Settle back to cruising speed when scrolling stops.
      let settle = 0;
      const onScroll = () => {
        window.clearTimeout(settle);
        settle = window.setTimeout(() => {
          loops.forEach((l) => gsap.to(l, { timeScale: l.timeScale() < 0 ? -1 : 1, duration: 0.8 }));
          skewTo.forEach((q) => q(0));
        }, 120);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="flex flex-col gap-3 overflow-hidden border-y border-border py-6 lg:py-8">
      {rows.map((items, r) => (
        <div key={r} className="marquee">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex flex-none items-center">
                {items.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className={`flex items-center gap-6 pr-6 font-sans text-[clamp(28px,4.4vw,64px)] font-semibold leading-none tracking-[-0.045em] ${
                      r % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--border-strong)]" : "text-text"
                    }`}
                  >
                    {item}
                    <span className="text-[0.45em] text-accent">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
