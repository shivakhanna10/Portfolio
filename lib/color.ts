// WCAG 2.x relative luminance and contrast, used to decide whether a project's
// accent is safe to use as UI color / text on a case-study page.

export const THEME_BG = { dark: "#0B0B0C", light: "#F7F6F3" } as const;
export const SITE_ACCENT = "#FF6B3D";
export const SITE_ACCENT_TEXT = { dark: "#FF6B3D", light: "#C2410C" } as const;

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * CSS custom properties for a case-study route. Per theme:
 * - `--accent` uses the project color when it reaches 3:1 against that theme's
 *   background (WCAG non-text contrast), otherwise the site accent.
 * - `--accent-text` uses it only at 4.5:1 (body-text contrast).
 * - `--on-accent` picks black or white text for filled accent buttons.
 */
export function projectAccentVars(accent: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const theme of ["dark", "light"] as const) {
    const bg = THEME_BG[theme];
    const ui = contrast(accent, bg) >= 3 ? accent : SITE_ACCENT;
    const text = contrast(accent, bg) >= 4.5 ? accent : SITE_ACCENT_TEXT[theme];
    const onAccent = contrast(ui, "#0B0B0C") >= contrast(ui, "#FFFFFF") ? "#0B0B0C" : "#FFFFFF";
    vars[`--project-accent-${theme}`] = ui;
    vars[`--project-accent-text-${theme}`] = text;
    vars[`--project-on-accent-${theme}`] = onAccent;
  }
  return vars;
}
