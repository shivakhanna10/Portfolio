"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { FINE_POINTER, REDUCED_MOTION } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";

/**
 * Pulls its child up to 8px toward the cursor when within 60px, then springs
 * back (Motion spring 200/15). The wrapper is a plain div; the effect and
 * Motion itself load lazily, and only on fine-pointer devices without reduced
 * motion, so touch devices never download either.
 */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery(FINE_POINTER);
  const reduced = useMediaQuery(REDUCED_MOTION);

  useEffect(() => {
    if (!fine || reduced) return;
    let cancelled = false;
    let detach: (() => void) | undefined;
    import("./magnetic-effect").then(({ attachMagnetic }) => {
      if (!cancelled && ref.current) detach = attachMagnetic(ref.current);
    });
    return () => {
      cancelled = true;
      detach?.();
    };
  }, [fine, reduced]);

  return (
    <div ref={ref} className={className ?? "inline-flex"}>
      {children}
    </div>
  );
}
