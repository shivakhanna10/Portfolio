"use client";

import { useEffect, type ReactNode } from "react";

// The first render (hard load) must not animate: the hero owns the entrance
// and LCP text can't start hidden. Later templates are client navigations.
let hasMounted = false;

/** Route change: fade + 12px rise on main content, 320ms ease-out-expo. */
export default function Template({ children }: { children: ReactNode }) {
  const animate = hasMounted;
  useEffect(() => {
    hasMounted = true;
  }, []);
  return <div className={animate ? "route-enter" : undefined}>{children}</div>;
}
