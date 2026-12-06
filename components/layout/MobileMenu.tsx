"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { lockScroll } from "@/lib/scroll";
import type { NavItem } from "./Header";

/**
 * Full-screen sheet for < 768px. A native modal <dialog> gives us the focus
 * trap, inert background and Escape handling; we add the scroll lock and
 * return focus to the menu button.
 */
export function MobileMenu({
  nav,
  onNavigate,
}: {
  nav: NavItem[];
  onNavigate: (id: string) => (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    lockScroll(open);
  }, [open]);

  // Hidden routes stay mounted under Activity: never leave the sheet open or scroll locked.
  useEffect(
    () => () => {
      lockScroll(false);
    },
    [],
  );

  // Close when the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="grid size-11 place-items-center rounded-full text-text hover:bg-surface-2 md:hidden"
      >
        <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <dialog
        id="mobile-menu"
        ref={dialog}
        aria-label="Menu"
        className="menu-sheet md:hidden"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => setOpen(false)}
      >
        <div className="flex min-h-full flex-col px-5 pb-8 pt-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="grid size-11 place-items-center rounded-full border border-border text-text"
            >
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-auto">
            <ul>
              <li className="menu-link" style={{ "--i": 0 } as React.CSSProperties}>
                <Link href="/" onClick={close} className="block py-2 text-display-lg">
                  Home
                </Link>
              </li>
              {nav.map((item, i) => (
                <li key={item.id} className="menu-link" style={{ "--i": i + 1 } as React.CSSProperties}>
                  <Link
                    href={`/#${item.id}`}
                    onClick={(e) => {
                      // Close synchronously so the scroll lock is lifted before we scroll.
                      dialog.current?.close();
                      lockScroll(false);
                      setOpen(false);
                      onNavigate(item.id)(e);
                    }}
                    className="block py-2 text-display-lg"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
