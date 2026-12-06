"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { REDUCED_MOTION } from "@/lib/motion";
import { onScrollFrame } from "@/lib/useMediaQuery";

/** Case-study cover: 16:9, scales 0.94 → 1 as it scrolls into view (scroll-linked). */
export function CoverReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia(REDUCED_MOTION).matches) return;
    // 0 when the cover's top meets the viewport bottom, 1 when it reaches 25% from the top.
    return onScrollFrame(() => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      el.style.transform = `scale(${0.94 + 0.06 * t})`;
    });
  }, []);

  return (
    <div ref={ref} className="relative aspect-video overflow-hidden rounded-md bg-surface">
      {children}
    </div>
  );
}
