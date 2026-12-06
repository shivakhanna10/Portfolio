"use client";

// Tiny bridge so any component can scroll through Lenis when it's active,
// falling back to native scrolling (instant with reduced motion).
import type Lenis from "lenis";
import { REDUCED_MOTION } from "./motion";

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION).matches;
}

export function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0);
    return;
  }
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
}

/** Smoothly scrolls to an in-page section. Returns false if it isn't on this page. */
export function scrollToId(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  if (lenis) lenis.scrollTo(el, { offset: id === "content" ? 0 : -24 });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "instant" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
  return true;
}

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle("scroll-locked", locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}
