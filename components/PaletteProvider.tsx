"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { PaletteData } from "./CommandPalette";

// cmdk + its dialog are only fetched once the palette is first opened (or the
// browser is idle), keeping them out of first-load JS.
const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

interface PaletteCtx {
  open: (trigger?: HTMLElement | null) => void;
}

const Ctx = createContext<PaletteCtx>({ open: () => {} });

export function usePalette() {
  return useContext(Ctx);
}

export function PaletteProvider({ data, children }: { data: PaletteData; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);

  const open = useCallback((el?: HTMLElement | null) => {
    trigger.current = el ?? (document.activeElement as HTMLElement | null);
    setLoaded(true);
    setIsOpen(true);
  }, []);

  const onOpenChange = useCallback((next: boolean) => {
    setIsOpen(next);
    if (!next) {
      // Return focus to whatever opened the palette.
      const el = trigger.current;
      requestAnimationFrame(() => el?.focus?.());
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onOpenChange(false);
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, open, onOpenChange]);

  // Warm the chunk when the main thread is idle so the first open is instant.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 2500));
    const id = idle(() => void import("./CommandPalette"));
    return () => {
      if (window.cancelIdleCallback && typeof id === "number") window.cancelIdleCallback(id);
    };
  }, []);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {loaded ? <CommandPalette data={data} open={isOpen} onOpenChange={onOpenChange} /> : null}
    </Ctx.Provider>
  );
}

/** Mono shortcut hint that reads ⌘K on Apple platforms and Ctrl K elsewhere (set by the boot script, no flash). */
export function ShortcutHint({ k = "K" }: { k?: string }) {
  return (
    <>
      <span className="kbd-mac">⌘{k}</span>
      <span className="kbd-other">Ctrl {k}</span>
    </>
  );
}
