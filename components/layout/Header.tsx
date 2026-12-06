"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ShortcutHint, usePalette } from "@/components/PaletteProvider";
import { MobileMenu } from "./MobileMenu";
import { scrollToId } from "@/lib/scroll";
import { onScrollFrame, useMediaQuery } from "@/lib/useMediaQuery";

// Same look as the animated pill, shown until Motion loads (and in the static HTML).
const StaticPill = () => <span aria-hidden="true" className="absolute inset-0 rounded-full bg-surface-2" />;
const NavPill = dynamic(() => import("./NavPill"), { ssr: false, loading: StaticPill });

export interface NavItem {
  id: string;
  label: string;
}

const HIDE_AFTER = 200;

/** Which nav item an inner route belongs to, so the pill stays meaningful off the home page. */
function routeSection(pathname: string): string | null {
  if (pathname.startsWith("/work")) return "work";
  if (pathname.startsWith("/writing")) return "writing";
  if (pathname.startsWith("/resume")) return null;
  return null;
}

export function Header({ nav, monogram, name }: { nav: NavItem[]; monogram: string; name: string }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const palette = usePalette();
  const wide = useMediaQuery("(min-width: 768px)");

  // Hide on scroll down past 200px, reveal on any upward scroll.
  useEffect(() => {
    let prev = window.scrollY;
    return onScrollFrame(() => {
      const y = window.scrollY;
      if (y < HIDE_AFTER) setHidden(false);
      else if (y > prev) setHidden(true);
      else if (y < prev) setHidden(false);
      prev = y;
    });
  }, []);

  // Scroll-spy: the section crossing the upper-middle of the viewport is active.
  useEffect(() => {
    if (!isHome) return;
    const els = nav.map((n) => document.getElementById(n.id)).filter((el): el is HTMLElement => !!el);
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = nav.find((n) => visible.get(n.id));
        setActive(first ? first.id : null);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome, nav]);

  const current = isHome ? active : routeSection(pathname);

  const onNavClick = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (isHome && !e.metaKey && !e.ctrlKey && !e.shiftKey && scrollToId(id)) e.preventDefault();
  };

  return (
    <header
      ref={headerRef}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => {
        if (!headerRef.current?.contains(e.relatedTarget as Node)) setFocusWithin(false);
      }}
      className="no-print fixed left-1/2 top-4 z-50 transition-[translate] duration-[420ms] ease-out-expo"
      // Spec says -120%, but with top: 16px that leaves the pill's bottom edge on screen;
      // translating by its full height plus the offset hides it completely.
      style={{ translate: hidden && !focusWithin ? "-50% calc(-100% - 24px)" : "-50% 0" }}
    >
      <div className="flex items-center gap-1 rounded-full border border-border p-1.5 backdrop-blur-[14px] backdrop-saturate-[1.4] [background:color-mix(in_oklab,var(--bg)_72%,transparent)]">
        <Link
          href="/"
          aria-label={`${name}, home`}
          className="grid h-11 min-w-11 place-items-center rounded-full px-3 display-italic text-[20px] leading-none md:h-9 md:min-w-9"
        >
          {monogram}
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center">
            {nav.map((item) => {
              const isActive = current === item.id;
              return (
                <li key={item.id} className="relative">
                  {isActive ? wide ? <NavPill /> : <StaticPill /> : null}
                  <Link
                    href={`/#${item.id}`}
                    onClick={onNavClick(item.id)}
                    aria-current={isActive ? (isHome ? "location" : "page") : undefined}
                    className={`relative block rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-[160ms] ${
                      isActive ? "text-text" : "text-muted hover:text-text"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-1">
          <Link
            href="/resume"
            className="hidden h-9 items-center rounded-full bg-text px-4 text-sm font-medium text-bg transition-opacity duration-[160ms] hover:opacity-85 sm:inline-flex"
          >
            Résumé
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={(e) => palette.open(e.currentTarget)}
            aria-label="Open command menu"
            aria-keyshortcuts="Meta+K Control+K"
            className="hidden h-9 items-center rounded-full px-3 font-mono text-[12px] tracking-[0.04em] text-muted transition-colors duration-[160ms] hover:bg-surface-2 hover:text-text md:inline-flex"
          >
            <ShortcutHint />
          </button>
          <MobileMenu nav={nav} onNavigate={onNavClick} />
        </div>
      </div>
    </header>
  );
}
