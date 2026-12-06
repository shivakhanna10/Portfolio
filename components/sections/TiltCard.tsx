"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, reducedMotion } from "@/components/motion/gsap";
import { FINE_POINTER } from "@/lib/motion";

/**
 * Perspective tilt that follows the pointer. Children marked data-depth="n"
 * shift further for higher n, so layers separate like a real 3D object.
 */
export function TiltCard({ children, className = "", max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia(FINE_POINTER).matches) return;
    const inner = el.firstElementChild as HTMLElement;
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
    const rx = gsap.quickTo(inner, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(inner, "rotationY", { duration: 0.8, ease: "power3" });
    const moves = layers.map((l) => ({
      x: gsap.quickTo(l, "x", { duration: 0.8, ease: "power3" }),
      y: gsap.quickTo(l, "y", { duration: 0.8, ease: "power3" }),
      d: Number(l.dataset.depth) || 1,
    }));

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * max);
      ry(px * max);
      moves.forEach((m) => {
        m.x(px * m.d * 14);
        m.y(py * m.d * 14);
      });
      el.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
      el.style.setProperty("--my", `${(py + 0.5) * 100}%`);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      moves.forEach((m) => {
        m.x(0);
        m.y(0);
      });
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={className} style={{ perspective: "1100px" }}>
      <div className="relative h-full w-full [transform-style:preserve-3d]">{children}</div>
    </div>
  );
}
