"use client";

import { useEffect, useRef } from "react";
import { onScrollFrame } from "@/lib/useMediaQuery";

/** 2px accent bar at the very top of the viewport tracking reading progress. */
export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    return onScrollFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    });
  }, []);

  return <div ref={ref} aria-hidden="true" className="reading-progress" style={{ transform: "scaleX(0)" }} />;
}
