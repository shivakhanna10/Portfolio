"use client";

import { useTheme } from "next-themes";
import { useCallback, useRef } from "react";
import { flushSync } from "react-dom";
import { Magnetic } from "@/components/ui/Magnetic";
import { prefersReducedMotion } from "@/lib/scroll";

/** Shared so the command palette's "Toggle theme" action gets the same reveal. */
export function useThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();

  return useCallback(
    (origin?: HTMLElement | null) => {
      const current = document.documentElement.getAttribute("data-theme") ?? resolvedTheme ?? "dark";
      const next = current === "dark" ? "light" : "dark";
      const apply = () => {
        flushSync(() => setTheme(next));
        // Set synchronously so the transition snapshot sees the new theme.
        document.documentElement.setAttribute("data-theme", next);
      };

      const reduced = prefersReducedMotion();
      if (!document.startViewTransition || reduced) {
        // Fallback: 240ms crossfade on color + background only.
        const root = document.documentElement;
        if (!reduced) root.classList.add("theme-fade");
        apply();
        if (!reduced) setTimeout(() => root.classList.remove("theme-fade"), 260);
        return;
      }

      const rect = origin?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top + rect.height / 2 : 0;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const transition = document.startViewTransition(apply);
      transition.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 500, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => {});
    },
    [resolvedTheme, setTheme],
  );
}

export function ThemeToggle() {
  const ref = useRef<HTMLButtonElement>(null);
  const switchTheme = useThemeSwitch();

  return (
    <Magnetic>
      <button
        ref={ref}
        type="button"
        onClick={() => switchTheme(ref.current)}
        aria-label="Toggle color theme"
        className="grid size-11 place-items-center rounded-full text-muted transition-colors duration-[160ms] hover:bg-surface-2 hover:text-text md:size-9"
      >
        {/* Sun ⇄ moon: rays retract and a mask circle carves the crescent. Driven by CSS on [data-theme]. */}
        <svg className="theme-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <mask id="theme-moon-mask">
            <rect width="24" height="24" fill="white" />
            <circle className="mask-circle" cx="30" cy="0" r="7" fill="black" />
          </mask>
          <circle className="core" cx="12" cy="12" r="4.5" fill="currentColor" mask="url(#theme-moon-mask)" />
          <g className="rays" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
          </g>
        </svg>
      </button>
    </Magnetic>
  );
}
