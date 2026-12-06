"use client";

import { useSyncExternalStore } from "react";
import { scrollToTop } from "@/lib/scroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        scrollToTop();
        document.getElementById("content")?.focus({ preventScroll: true });
      }}
      className="inline-flex min-h-11 items-center gap-2 text-left uppercase transition-colors duration-[160ms] hover:text-text"
    >
      Back to top <span aria-hidden="true">↑</span>
    </button>
  );
}

const noop = () => () => {};

/** The build captured a year for the static HTML; the browser corrects it if a new year has started since. */
export function CurrentYear({ fallback }: { fallback: number }) {
  const year = useSyncExternalStore(
    noop,
    () => new Date().getFullYear(),
    () => fallback,
  );
  return <span suppressHydrationWarning>{year}</span>;
}
