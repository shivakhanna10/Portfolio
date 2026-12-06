"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/content/types";
import { scrollToId } from "@/lib/scroll";

/**
 * Sticky TOC in the left margin at >= 1280px (hidden below), built from H2/H3
 * at build time. The heading most recently scrolled past is highlighted.
 */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);
    if (!headings.length) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const line = window.innerHeight * 0.3;
        let current: string | null = null;
        for (const h of headings) {
          if (h.getBoundingClientRect().top <= line) current = h.id;
          else break;
        }
        setActive(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <nav aria-label="Table of contents" className="absolute inset-y-0 left-0 hidden w-[200px] xl:block">
      <div className="sticky top-32">
        <p className="text-mono-sm mb-4 text-muted">Contents</p>
        <ol className="flex flex-col gap-1 border-l border-border">
          {items.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    if (scrollToId(item.id)) e.preventDefault();
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={`-ml-px block border-l py-1 text-[13.5px] leading-snug transition-colors duration-[160ms] ${
                    item.depth === 3 ? "pl-7" : "pl-4"
                  } ${isActive ? "border-accent text-text" : "border-transparent text-muted hover:text-text"}`}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
