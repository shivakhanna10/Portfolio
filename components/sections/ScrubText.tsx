"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/components/motion/gsap";

/**
 * A statement whose words light up one by one as it scrolls through the
 * viewport (scroll-scrubbed, so scrolling back dims them again). Words are
 * server-rendered spans; without JS or with reduced motion it reads normally.
 */
export function ScrubText({ text, accent = [], className = "" }: { text: string; accent?: string[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(/\s+/);
  const hot = new Set(accent.map((w) => w.toLowerCase()));

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".scrub-word"));
    let lit = -1;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 78%",
      end: "bottom 42%",
      scrub: true,
      onUpdate: (self) => {
        const n = Math.round(self.progress * spans.length) - 1;
        if (n === lit) return;
        spans.forEach((s, i) => s.classList.toggle("is-lit", i <= n));
        lit = n;
      },
    });
    const intro = gsap.from(el, { y: 40, opacity: 0, duration: 1.2, scrollTrigger: { trigger: el, start: "top 90%" } });
    return () => {
      st.kill();
      intro.scrollTrigger?.kill();
      intro.kill();
    };
  }, []);

  return (
    <p ref={ref} className={`scrub-text ${className}`}>
      {words.map((w, i) => {
        const bare = w.replace(/[^\p{L}\p{N}%+×₹]/gu, "").toLowerCase();
        return (
          <span key={i} className={`scrub-word ${hot.has(bare) ? "is-accent" : ""}`}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </p>
  );
}
