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

// When each beat starts and how long it takes, in seconds
const T = { draw: 0.1, drawFor: 0.75, flood: 0.7, floodFor: 0.65, open: 1.4, openFor: 0.85, fontWait: 1.2 };

/**
 * First visit of a session: the ink splash. On a page of ink the name is traced in outline as if on a proof,
 * a circle of light sweeps in and floods the letters solid, then the light opens from the centre into a hole
 * onto the page. Any key or tap skips to the opening. Repeat visits and reduced motion skip it (the boot
 * script marks <html class="intro-seen"> before paint, so it never flashes). CSS hides it after 6s regardless.
 */
export function Preloader({ name, role, place }: { name: string; role: string; place: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [first = name, ...rest] = name.split(/\s+/).filter(Boolean);
  const last = rest.join(" ");

  useEffect(() => {
    const el = root.current;
    const d = document.documentElement;
    if (!el || d.classList.contains("intro-seen") || reducedMotion()) {
      finish();
      return;
    }

    let tl: gsap.core.Timeline | undefined;
    let cancelled = false;
    const wipe = el.querySelector("[data-wipe]");
    const flood = el.querySelector("[data-flood]");
    const meta = el.querySelectorAll("[data-pmeta]");

    const start = () => {
      if (cancelled) return;
      const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24;
      tl = gsap.timeline({ onComplete: finish });
      tl.to(meta, { opacity: 1, duration: 0.8, stagger: 0.08 }, 0.1)
        .to(wipe, { attr: { width: 1000 }, duration: T.drawFor, ease: "expo.out" }, T.draw)
        .to(flood, { attr: { cx: 500, r: 760 }, duration: T.floodFor, ease: "power4.inOut" }, T.flood)
        .addLabel("open", T.open)
        .call(() => window.dispatchEvent(new Event("intro:lift")), [], "open")
        .to(el, { "--hole": `${radius}px`, duration: T.openFor, ease: "power4.inOut" }, "open");
    };

    // Trace the real letters: wait for the font, but never longer than fontWait.
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, T.fontWait * 1000))]).then(start);

    const skip = () => {
      if (tl && tl.time() < T.open) tl.seek("open");
    };
    window.addEventListener("keydown", skip);
    el.addEventListener("pointerdown", skip);

    return () => {
      cancelled = true;
      tl?.kill();
      window.removeEventListener("keydown", skip);
      el.removeEventListener("pointerdown", skip);
    };
  }, []);

  const lines = (
    <>
      <text x={500} y={255} fontSize={300} letterSpacing="0.01em" style={{ fill: "var(--accent)" }}>
        {first.toUpperCase()}
      </text>
      {last ? (
        <text x={500} y={424} fontSize={196} letterSpacing="0.01em" style={{ fill: "var(--bg)" }}>
          {last.toUpperCase()}
        </text>
      ) : null}
    </>
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="preloader splash fixed inset-0 z-[95] flex-col bg-text p-[var(--gutter)]"
      style={
        {
          "--hole": "0px",
          maskImage: "radial-gradient(circle var(--hole) at 50% 50%, transparent calc(var(--hole) - 1px), #000 var(--hole))",
          WebkitMaskImage: "radial-gradient(circle var(--hole) at 50% 50%, transparent calc(var(--hole) - 1px), #000 var(--hole))",
        } as React.CSSProperties
      }
    >
      <p className="flex gap-[0.6em] text-[11px] font-medium uppercase tracking-[0.2em] text-bg/70">
        <span data-pmeta style={{ opacity: 0 }}>
          {role}
        </span>
        <span data-pmeta className="text-accent" style={{ opacity: 0 }}>
          /
        </span>
        <span data-pmeta style={{ opacity: 0 }}>
          {place}
        </span>
      </p>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 23 1000 414" className="splash-name font-sans font-black" style={{ overflow: "visible" }}>
          <defs>
            <filter id="splash-outline">
              <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside" />
              <feComposite in="SourceGraphic" in2="inside" operator="out" />
            </filter>
            <clipPath id="splash-wipe">
              <rect data-wipe x={0} y={0} width={0} height={440} />
            </clipPath>
            <clipPath id="splash-flood">
              <circle data-flood cx={-260} cy={230} r={70} />
            </clipPath>
          </defs>
          {/* the outlines come from each letter's silhouette, so overlaps inside a letter never show */}
          <g clipPath="url(#splash-wipe)" filter="url(#splash-outline)" textAnchor="middle">
            {lines}
          </g>
          <g clipPath="url(#splash-flood)" textAnchor="middle">
            {lines}
          </g>
        </svg>
      </div>
    </div>
  );
}
