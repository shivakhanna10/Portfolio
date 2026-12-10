"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/components/motion/gsap";
import type { HeroScene } from "@/components/three/heroScene";

/** Runs `cb` once, when the hero should start entering (curtain lifting, or straight away). */
function onHeroStart(cb: () => void): () => void {
  const d = document.documentElement;
  if (d.classList.contains("intro-done")) {
    cb();
    return () => {};
  }
  let fired = false;
  const run = () => {
    if (fired) return;
    fired = true;
    cb();
  };
  window.addEventListener("intro:lift", run);
  window.addEventListener("intro:done", run);
  return () => {
    window.removeEventListener("intro:lift", run);
    window.removeEventListener("intro:done", run);
  };
}

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The 3D stage behind the hero. A static figure is server-rendered as the fallback;
 * Three.js loads after hydration (its own chunk) and cross-fades over it.
 * Skipped with reduced motion or without WebGL.
 */
export function HeroStage() {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || reducedMotion() || !webglAvailable()) return;

    let scene: HeroScene | null = null;
    let cancelled = false;
    let stopStart = () => {};
    let trigger: ScrollTrigger | undefined;

    import("@/components/three/heroScene").then(({ createHeroScene }) => {
      if (cancelled) return;
      const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
      // the static figure stays until the 3D one has its textures
      scene = createHeroScene(el, { mobile, onReady: () => !cancelled && setLive(true) });
      if (!scene) return;
      stopStart = onHeroStart(() => scene?.enter());
      const section = el.closest("section");
      if (section) {
        trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => scene?.setScroll(self.progress),
        });
      }
    });

    return () => {
      cancelled = true;
      stopStart();
      trigger?.kill();
      scene?.destroy();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div ref={host} className={`hero-canvas ${live ? "is-live" : ""}`} />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, sized by CSS, swapped out for WebGL */}
      <img src="/hero/figure.webp" alt="" width={720} height={1440} decoding="async" className="figure-fallback" />
      <div className="hero-vignette absolute inset-0" />
    </div>
  );
}

/** Hero copy: characters rise in after the preloader, then drift up and fade as you scroll away. */
export function HeroMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = el.querySelectorAll<HTMLElement>(".hero-char");
    const fades = el.querySelectorAll<HTMLElement>(".hero-in");

    if (reducedMotion()) {
      gsap.set(chars, { yPercent: 0, y: 0, rotate: 0 });
      gsap.set(fades, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      // Take over the CSS "before" state so GSAP owns the transforms from here.
      gsap.set(chars, { yPercent: 112, rotate: 6, y: 0 });
      gsap.set(fades, { opacity: 0, y: 18 });
    }, el);

    const stop = onHeroStart(() => {
      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(chars, { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.04 }, 0).to(
          fades,
          { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 },
          0.45,
        );

        gsap.to(el, {
          yPercent: -12,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      });
    });

    return () => {
      stop();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      {children}
    </div>
  );
}

/** "SCROLL" label with a drawing line; fades out after 80px of scroll. */
export function ScrollCue() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setHidden(window.scrollY > 80));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`flex flex-none flex-col items-center gap-3 text-mono-sm text-muted transition-opacity duration-[420ms] ${
        hidden ? "opacity-0" : ""
      }`}
    >
      <span className="[writing-mode:vertical-rl]">Scroll</span>
      <span className="scroll-cue-line" />
    </div>
  );
}
