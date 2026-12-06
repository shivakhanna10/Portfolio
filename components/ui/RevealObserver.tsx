"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Drives every `.reveal` element with one IntersectionObserver: fade up 24px
 * when 15% visible, once only. The hidden state is CSS gated on `html.js`, so
 * content is never invisible without JavaScript. One observer keeps this out
 * of every section's client bundle (vs. a Motion component per block).
 * Elements already above the fold on load are revealed immediately so only the
 * hero entrance animates above the fold.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );

    const fold = window.innerHeight;
    for (const el of els) {
      const rect = el.getBoundingClientRect();
      if (rect.top < fold && rect.bottom > 0 && rect.top < fold * 0.85 && performance.now() < 3000) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
