import { animate } from "motion";
import { spring } from "@/lib/motion";

const RADIUS = 60; // px around the element where the pull starts
const MAX_PULL = 8; // px

/** Attaches the magnetic pull to `el`. Returns a cleanup that snaps it back. */
export function attachMagnetic(el: HTMLElement): () => void {
  let frame = 0;
  let current = { x: 0, y: 0 };

  const moveTo = (x: number, y: number) => {
    if (x === current.x && y === current.y) return;
    current = { x, y };
    animate(el, { x, y }, { type: "spring", ...spring.magnetic });
  };

  const onMove = (e: PointerEvent) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      // Distance from the cursor to the element's edge, not its center.
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) > RADIUS) return moveTo(0, 0);
      const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + RADIUS);
      const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + RADIUS);
      moveTo(Math.max(-1, Math.min(1, nx)) * MAX_PULL, Math.max(-1, Math.min(1, ny)) * MAX_PULL);
    });
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onMove);
    moveTo(0, 0);
  };
}
