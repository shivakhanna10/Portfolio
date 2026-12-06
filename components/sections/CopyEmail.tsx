"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";

/**
 * Large pill showing the email. Click copies it (toast + "Copied ✓" swap with a
 * 160ms crossfade). It's a real mailto: link, so without JS it still works.
 */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toast = useToast();

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <a
      href={`mailto:${email}`}
      onClick={(e) => {
        if (!navigator.clipboard || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigator.clipboard.writeText(email).then(
          () => {
            setCopied(true);
            toast("Email copied");
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 2000);
          },
          () => {
            window.location.href = `mailto:${email}`;
          },
        );
      }}
      aria-label={`Copy email address ${email}`}
      className="group relative inline-grid min-h-14 w-full place-items-center rounded-full border border-border-strong bg-surface px-6 py-4 font-mono text-[clamp(15px,1.6vw,20px)] tracking-[0.01em] transition-colors duration-[160ms] hover:bg-surface-2 sm:w-fit sm:px-8"
    >
      <span
        className={`col-start-1 row-start-1 transition-opacity duration-[160ms] ${copied ? "opacity-0" : "opacity-100"}`}
      >
        {email}
      </span>
      <span
        aria-hidden="true"
        className={`col-start-1 row-start-1 transition-opacity duration-[160ms] ${copied ? "opacity-100" : "opacity-0"}`}
      >
        Copied ✓
      </span>
    </a>
  );
}
