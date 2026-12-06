"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION } from "@/lib/motion";

const DURATION = 1400;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const format = (n: number) => new Intl.NumberFormat("en-US").format(n);

/**
 * Counts up from 0 over 1.4s when 40% visible, once. The server renders the
 * final number so it's correct without JS and for crawlers. The animation
 * writes textContent directly (one text node, never re-rendered by React) so a
 * 60fps count-up costs no React renders.
 */
export function StatCounter({ value, suffix, sinceYear }: { value: number; suffix: string; sinceYear?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = sinceYear ? Math.max(0, new Date().getFullYear() - sinceYear) : value;
    if (window.matchMedia(REDUCED_MOTION).matches) {
      el.textContent = format(target) + suffix;
      return;
    }

    let frame = 0;
    const r = el.getBoundingClientRect();
    // Only reset to 0 if it's still off-screen, so nobody sees a number vanish.
    const offscreen = r.top > window.innerHeight || r.bottom < 0;
    if (!offscreen) {
      el.textContent = format(target) + suffix;
      return;
    }
    el.textContent = format(0) + suffix;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          el.textContent = format(Math.round(target * easeOut(t))) + suffix;
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, suffix, sinceYear]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }} suppressHydrationWarning>
      {`${format(value)}${suffix}`}
    </span>
  );
}
