"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER, REDUCED_MOTION } from "@/lib/motion";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, [data-cursor]";

/**
 * A ring that trails the pointer (the native cursor stays: it's the precise
 * one). It grows over anything clickable and becomes a filled label over
 * elements with data-cursor="View". Fine pointers only.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) return;

    let x = -100, y = -100, cx = -100, cy = -100, frame = 0;
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add("is-on");
      const target = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
      const text = target?.dataset.cursor;
      el.classList.toggle("is-hover", !!target && !text);
      el.classList.toggle("is-label", !!text);
      if (text && label.current && label.current.textContent !== text) label.current.textContent = text;
    };
    const onLeave = () => el.classList.remove("is-on");

    frame = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="cursor no-print" aria-hidden="true">
      <span ref={label} className="cursor-label" />
    </div>
  );
}
