"use client";

import { ChevronsLeftRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Placeholder } from "@/components/ui/Placeholder";

interface Side {
  src: string;
  exists: boolean;
}

function Layer({ side, label, alt }: { side: Side; label: string; alt: string }) {
  return side.exists ? (
    <Image src={side.src} alt={`${label}: ${alt}`} fill sizes="(min-width: 1280px) 1184px, 100vw" className="object-cover" />
  ) : (
    // "Before" reads as the faded state, "After" in full accent.
    <Placeholder
      title={label}
      label={label === "Before" ? alt : undefined}
      align={label === "After" ? "right" : "left"}
      accent={label === "Before" ? "color-mix(in oklab, var(--accent) 25%, #6b6b72)" : "var(--accent)"}
    />
  );
}

export function BeforeAfterSlider({ before, after, alt }: { before: Side; after: Side; alt: string }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = useCallback((clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromClientX(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromClientX(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? pos - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? pos + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <figure className="breakout">
      <div
        ref={ref}
        className="relative aspect-video touch-pan-y select-none overflow-hidden rounded-md bg-surface"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <Layer side={after} label="After" alt={alt} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Layer side={before} label="Before" alt={alt} />
        </div>

        <div
          role="slider"
          tabIndex={0}
          aria-label={`Comparison slider: ${alt}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% before`}
          onKeyDown={onKeyDown}
          className="absolute inset-y-0 -ml-[22px] flex w-11 cursor-ew-resize justify-center"
          style={{ left: `${pos}%` }}
        >
          <span className="h-full w-px bg-white/80" />
          <span className="absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-black/50 text-white backdrop-blur">
            <ChevronsLeftRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </span>
        </div>
      </div>
      <figcaption className="mt-4 flex justify-between font-mono text-[12.5px] uppercase tracking-[0.04em] text-muted">
        <span>Before</span>
        <span>Drag or use arrow keys</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}
