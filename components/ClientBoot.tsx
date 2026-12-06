"use client";

import dynamic from "next/dynamic";
import { useLayoutEffect } from "react";

// Lenis loads after hydration, never in the server bundle.
const SmoothScroll = dynamic(() => import("./SmoothScroll"), { ssr: false });

/**
 * Re-applies the boot script's <html> markers. In development, Strict Mode's
 * remount resets <html> attributes that React doesn't own; in production this
 * is a no-op because the inline script already set them.
 */
export function ClientBoot() {
  useLayoutEffect(() => {
    const d = document.documentElement;
    d.classList.add("js");
    try {
      if (sessionStorage.getItem("intro-seen")) d.classList.add("intro-seen");
    } catch {}
    if (!d.hasAttribute("data-platform")) {
      const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
      const p = nav.userAgentData?.platform || navigator.platform || "";
      d.setAttribute("data-platform", /mac|iphone|ipad|ipod/i.test(p) ? "mac" : "other");
    }
  }, []);

  // Spotlight cards: one delegated listener feeds the pointer position to whichever card is hovered.
  useLayoutEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.(".spotlight") as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return <SmoothScroll />;
}
