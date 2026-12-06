"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";

/**
 * Wraps Shiki's build-time highlighted <pre> (both themes as CSS variables)
 * with a copy button. Highlighting costs no client JS; only this button does.
 */
export function CodeBlock(props: ComponentProps<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () => {
    const text = ref.current?.innerText ?? "";
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="code-block group relative overflow-hidden rounded-md border border-border bg-surface">
      <pre ref={ref} {...props} />
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy code"}
        className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-surface-2/80 text-muted opacity-100 backdrop-blur transition-[opacity,color] duration-[160ms] hover:text-text focus-visible:opacity-100 fine-pointer:opacity-0 fine-pointer:group-hover:opacity-100 md:size-9"
      >
        {copied ? <Check size={16} strokeWidth={1.5} aria-hidden="true" /> : <Copy size={16} strokeWidth={1.5} aria-hidden="true" />}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Code copied" : ""}
      </span>
    </div>
  );
}
