/**
 * Generated stand-in for any image that doesn't exist in public/ yet: a
 * gradient derived from the accent with the title set in the display font.
 * Fills its positioned parent, so the parent owns the aspect ratio. Adding the
 * real file is the only change needed to replace it.
 *
 * `accent` is any CSS color, including `var(--accent)`, so MDX figures pick up
 * the case study's own accent without being told it.
 */
export function Placeholder({
  title,
  accent,
  label,
  className = "",
  size = "md",
  align = "left",
}: {
  title: string;
  accent: string;
  /** Small mono caption, e.g. "Before". */
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Right-align the title and label (e.g. the "After" side of a comparison). */
  align?: "left" | "right";
}) {
  const mix = (pct: number, base: string) => `color-mix(in oklab, ${accent} ${pct}%, ${base})`;
  const fontSize = { sm: "clamp(16px, 9cqi, 40px)", md: "clamp(24px, 9cqi, 96px)", lg: "clamp(32px, 22cqi, 160px)" }[size];

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{
        containerType: "inline-size",
        backgroundColor: mix(22, "#0b0b0c"),
        backgroundImage: [
          `radial-gradient(120% 90% at 85% 10%, ${mix(85, "#ffffff")} 0%, transparent 55%)`,
          `radial-gradient(90% 80% at 0% 100%, ${mix(55, "#0b0b0c")} 0%, transparent 60%)`,
          `linear-gradient(160deg, ${mix(55, "#0b0b0c")} 0%, ${mix(22, "#0b0b0c")} 70%)`,
        ].join(","),
      }}
    >
      <div
        className="absolute inset-0 opacity-[0.18] mix-blend-overlay"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 1.5px)",
          backgroundSize: "24px 24px",
        }}
      />
      {label ? (
        <span className={`absolute top-4 ${align === "right" ? "right-4 text-right" : "left-4"} font-mono text-[11px] uppercase tracking-[0.06em] text-white/75`}>
          {label}
        </span>
      ) : null}
      <span
        className={`absolute bottom-[6%] left-[6%] right-[6%] ${align === "right" ? "text-right" : ""} font-display leading-[0.95] tracking-[-0.03em] text-white/95 text-balance`}
        style={{ fontSize }}
      >
        {title}
      </span>
    </div>
  );
}
