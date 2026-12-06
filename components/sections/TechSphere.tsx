"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION } from "@/lib/motion";

/**
 * A 3D tag cloud: tools placed on a Fibonacci sphere and rotated every frame
 * with plain CSS transforms (no WebGL needed). It spins slowly on its own,
 * follows a drag, and pauses off-screen. Items nearer the viewer are larger
 * and brighter; the front-most few glow in the accent.
 */
export function TechSphere({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>(".sphere-item"));
    const n = nodes.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts = nodes.map((_, i) => {
      const y = 1 - (i / Math.max(1, n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      return { x: Math.cos(t) * r, y, z: Math.sin(t) * r };
    });

    const reduced = window.matchMedia(REDUCED_MOTION).matches;
    const ax = 0.0018; // radians per frame
    let ay = 0.0032;
    let rotX = 0.4, rotY = 0;
    let dragging = false, lastX = 0, lastY = 0, frame = 0, visible = false;

    const draw = () => {
      const radius = el.clientWidth * 0.42;
      const cx = Math.cos(rotX), sx = Math.sin(rotX), cy = Math.cos(rotY), sy = Math.sin(rotY);
      for (let i = 0; i < n; i++) {
        const p = pts[i]!;
        // rotate around Y then X
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 back → 1 front
        const s = 0.55 + depth * 0.75;
        const node = nodes[i]!;
        node.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x1 * radius}px, ${y2 * radius}px, 0) scale(${s})`;
        node.style.opacity = String(0.12 + depth * 0.88);
        node.style.zIndex = String(Math.round(depth * 100));
        node.style.filter = depth < 0.35 ? `blur(${(0.35 - depth) * 4}px)` : "none";
        node.classList.toggle("is-hot", depth > 0.93);
      }
    };

    const loop = () => {
      frame = 0;
      if (!visible) return;
      if (!dragging) {
        rotY += ay;
        rotX += ax * Math.sin(rotY * 0.5);
        ay += (0.0032 - ay) * 0.02; // ease back to cruising speed after a fling
      }
      draw();
      frame = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible && !reduced && !frame) frame = requestAnimationFrame(loop);
    });
    io.observe(el);
    draw();

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.008;
      rotX -= dy * 0.008;
      ay = dx * 0.002;
      if (reduced) draw();
    };
    const up = () => {
      dragging = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    window.addEventListener("resize", draw);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <div ref={root} className="sphere" aria-hidden="true">
      <div className="sphere-core" />
      <div className="sphere-ring" />
      {items.map((t) => (
        <span key={t} className="sphere-item">
          {t}
        </span>
      ))}
    </div>
  );
}
