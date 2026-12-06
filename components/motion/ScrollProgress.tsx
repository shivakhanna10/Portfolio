"use client";

import { useEffect, useRef } from "react";
import { onScrollFrame } from "@/lib/useMediaQuery";

/** A 2px ember-to-amber bar across the top that tracks reading progress. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return onScrollFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    });
  }, []);
  return <div ref={ref} className="scroll-progress no-print" aria-hidden="true" />;
}
