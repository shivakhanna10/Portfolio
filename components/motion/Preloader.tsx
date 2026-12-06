"use client";

import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "./gsap";

const SEEN_KEY = "intro-seen";

function finish() {
  const d = document.documentElement;
  d.classList.add("intro-done");
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
  window.dispatchEvent(new Event("intro:done"));
}

/**
 * First visit of a session: a counter runs to 100 while the name assembles,
 * then the panel lifts like a curtain and the hero takes over. Repeat visits
 * and reduced motion skip it (the boot script marks <html class="intro-seen">
 * before paint, so it never flashes). CSS hides it after 6s no matter what.
 */
export function Preloader({ name, role, place }: { name: string; role: string; place: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const d = document.documentElement;
    if (!el || d.classList.contains("intro-seen") || reducedMotion()) {
      finish();
      return;
    }

    const counter = el.querySelector<HTMLElement>("[data-count]");
    const bar = el.querySelector<HTMLElement>("[data-bar]");
    const chars = el.querySelectorAll<HTMLElement>("[data-pchar]");
    const state = { n: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.from(chars, { yPercent: 110, duration: 0.9, stagger: 0.035, ease: "expo.out" }, 0)
        .from("[data-pmeta]", { opacity: 0, y: 10, duration: 0.6, stagger: 0.08 }, 0.2)
        .to(
          state,
          {
            n: 100,
            duration: 1.5,
            ease: "power2.inOut",
            onUpdate: () => {
              const v = Math.round(state.n);
              if (counter) counter.textContent = String(v).padStart(3, "0");
              if (bar) bar.style.transform = `scaleX(${state.n / 100})`;
            },
          },
          0.1,
        )
        .to(chars, { yPercent: -110, duration: 0.6, stagger: 0.02, ease: "expo.in" }, ">-0.05")
        .to("[data-pmeta]", { opacity: 0, duration: 0.3 }, "<")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, ">-0.2")
        // The hero starts entering while the curtain is still lifting.
        .call(() => window.dispatchEvent(new Event("intro:lift")), [], "<0.35");
    }, el);

    return () => ctx.revert();
  }, []);

  const letters = name.split("");

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="preloader fixed inset-0 z-[95] flex-col justify-between bg-bg p-[var(--gutter)] text-text"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <div className="flex items-start justify-between text-mono-sm text-muted">
        <span data-pmeta>Portfolio · {place}</span>
        <span data-pmeta>{role}</span>
      </div>

      <div className="flex items-end justify-between gap-8">
        <p className="overflow-hidden font-sans text-[clamp(44px,9vw,132px)] font-semibold leading-[0.9] tracking-[-0.055em]">
          {letters.map((c, i) => (
            <span key={i} data-pchar className="inline-block whitespace-pre">
              {c}
            </span>
          ))}
        </p>
        <p className="font-mono text-[clamp(40px,7vw,96px)] leading-none tabular-nums text-accent">
          <span data-count>000</span>
        </p>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-border">
        <div data-bar className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
      </div>
    </div>
  );
}
