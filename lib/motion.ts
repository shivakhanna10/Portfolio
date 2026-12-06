// Mirrors the motion tokens in app/globals.css so JS-driven animation matches CSS.

export const ease = {
  outExpo: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

/** Seconds, for Motion. */
export const dur = {
  fast: 0.16,
  base: 0.42,
  slow: 0.8,
} as const;

export const spring = {
  navPill: { type: "spring", stiffness: 380, damping: 32 },
  preview: { stiffness: 150, damping: 20 },
  magnetic: { stiffness: 200, damping: 15 },
  dots: { stiffness: 170, damping: 18 },
} as const;

/** Media query for devices where hover-only effects make sense. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
