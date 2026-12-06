"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FINE_POINTER, REDUCED_MOTION } from "@/lib/motion";
import { setLenis } from "@/lib/scroll";
import { gsap, ScrollTrigger } from "@/components/motion/gsap";

/**
 * Lenis smooth scrolling driven by GSAP's ticker, so ScrollTrigger scrubs and
 * pins read the exact same scroll position Lenis renders (no jitter between
 * the two). Desktop only: touch devices and reduced motion keep native
 * scrolling, and ScrollTrigger works on native scroll there.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: { offset: -96 }, autoRaf: false });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
      document.documentElement.dataset.lenis = "on";
      destroy = () => {
        gsap.ticker.remove(tick);
        setLenis(null);
        lenis.destroy();
      };
    });

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);

  // Layout can shift after fonts and images settle; re-measure every trigger then.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    const id = window.setTimeout(refresh, 400);
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", refresh);
    };
  }, [pathname]);

  return null;
}
