"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/components/motion/gsap";

/**
 * Desktop: the section pins and the project track slides sideways as you
 * scroll. Cards swing in from a slight 3D angle and their screenshots drift
 * inside the browser frame. Touch, narrow screens and reduced motion get the
 * plain vertical list.
 */
export function WorkGallery({ children, total }: { children: ReactNode; total: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const track = el.querySelector<HTMLElement>("[data-work-track]");
      const counter = el.querySelector<HTMLElement>("[data-work-count]");
      const progress = el.querySelector<HTMLElement>("[data-work-progress]");
      if (!track) return;
      const cards = Array.from(track.querySelectorAll<HTMLElement>("[data-work-card]"));
      // GSAP owns these transforms here; the CSS reveal's transform transition would fight the scrub.
      cards.forEach((c) => c.classList.remove("reveal"));

      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progress) progress.style.transform = `scaleX(${self.progress})`;
            if (counter) {
              const n = Math.min(total, Math.floor(self.progress * total) + 1);
              counter.textContent = String(n).padStart(2, "0");
            }
          },
        },
      });

      cards.forEach((card, i) => {
        if (i > 0) {
          gsap.fromTo(
            card,
            { rotationY: -18, z: -120, opacity: 0.35, transformPerspective: 1400, transformOrigin: "0% 50%" },
            {
              rotationY: 0,
              z: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: slide, start: "left 100%", end: "left 45%", scrub: true },
            },
          );
        }
        const shot = card.querySelector<HTMLElement>("[data-work-shot]");
        if (shot) {
          gsap.fromTo(
            shot,
            { xPercent: 3.5 },
            {
              xPercent: -3.5,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
            },
          );
        }
      });

      return () => cards.forEach((c) => c.classList.add("reveal", "is-visible"));
    });

    return () => mm.revert();
  }, [total]);

  return (
    <div ref={ref} className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-between lg:overflow-hidden">
      {children}
    </div>
  );
}
