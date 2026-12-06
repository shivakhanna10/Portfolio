import type { ReactNode } from "react";

/** A headline number with a mono label, e.g. <Metric value="41%" label="Increase in invoice completion" />. */
export function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-t border-border pt-4">
      <p className="text-display-lg text-text">{value}</p>
      <p className="text-mono-sm mt-3 text-muted">{label}</p>
    </div>
  );
}

/** Optional row of metrics: 1 column on mobile, up to 3 across. */
export function Metrics({ children }: { children: ReactNode }) {
  return <div className="breakout-md grid grid-cols-1 gap-8 sm:grid-cols-3">{children}</div>;
}
