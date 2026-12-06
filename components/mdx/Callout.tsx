import type { ReactNode } from "react";

/** An aside on a --surface card. */
export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="card px-6 py-5 text-[16px] leading-relaxed sm:px-8 sm:py-6">
      {title ? <p className="text-mono-sm mb-2 text-accent-text">{title}</p> : null}
      <div className="flex flex-col gap-3 [&_p]:m-0">{children}</div>
    </aside>
  );
}
