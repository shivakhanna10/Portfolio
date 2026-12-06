"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { REDUCED_MOTION } from "@/lib/motion";
import { onScrollFrame } from "@/lib/useMediaQuery";

/**
 * A 1px line beside the dates that fills with the accent, top to bottom, as
 * the section scrolls through the viewport (scroll-linked, no easing). With
 * reduced motion it renders fully filled.
 *
 * A rAF scroll handler rather than Motion's useScroll: identical behavior, and
 * it keeps Motion (~40kB gzipped) out of the home page's first-load JS.
 */
export function TimelineFill({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const bar = fill.current;
    if (!el || !bar) return;
    if (window.matchMedia(REDUCED_MOTION).matches) {
      bar.style.transform = "scaleY(1)";
      return;
    }
    // Progress 0 → 1 between "section top at 75% of viewport" and "section bottom at 60%".
    return onScrollFrame(() => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.75;
      const end = vh * 0.6;
      const progress = (start - r.top) / (r.height + start - end);
      bar.style.transform = `scaleY(${Math.min(1, Math.max(0, progress))})`;
    });
  }, []);

  return (
    <div ref={ref} className="relative">
      <div aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-px bg-border">
        <div ref={fill} className="absolute inset-0 origin-top bg-accent" style={{ transform: "scaleY(0)" }} />
      </div>
      {children}
    </div>
  );
}
