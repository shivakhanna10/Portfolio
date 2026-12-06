import type { ReactNode } from "react";

/**
 * Shared section header: mono index on the left ("02 / Work"), display title
 * across columns 1–8 with exactly one italic word, and an optional one-line
 * description on 9–12, bottom-aligned with the title. Stacks on mobile.
 */
export function SectionHeader({
  index,
  label,
  title,
  italic,
  description,
  aside,
  id,
}: {
  index: string;
  label: string;
  /** Full title text; `italic` must be one word inside it. */
  title: string;
  italic: string;
  description?: ReactNode;
  /** Right-aligned action, e.g. "All posts →". */
  aside?: ReactNode;
  id?: string;
}) {
  const at = title.indexOf(italic);
  const before = at >= 0 ? title.slice(0, at) : title;
  const after = at >= 0 ? title.slice(at + italic.length) : "";

  return (
    <header className="mb-12 lg:mb-24">
      <p className="reveal text-mono-sm text-muted mb-6">
        {index} / {label}
      </p>
      <div className="grid-site items-end gap-y-6">
        <h2 id={id} className="reveal text-display-lg col-span-full lg:col-span-8">
          {before}
          {at >= 0 ? <em className="display-italic">{italic}</em> : null}
          {after}
        </h2>
        {description || aside ? (
          <div className="reveal col-span-full text-muted lg:col-span-4 lg:pb-2 lg:text-right" style={{ "--i": 1 } as React.CSSProperties}>
            {description ? <p className="lg:ml-auto lg:max-w-[36ch]">{description}</p> : null}
            {aside}
          </div>
        ) : null}
      </div>
    </header>
  );
}
