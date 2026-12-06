// Shared pieces for next/og images. Fonts are TTFs vendored in assets/fonts
// (Satori can't read woff2) and read at module scope, outside render.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { site } from "@/content/site";

export const OG_SIZE = { width: 1200, height: 630 };

const dir = join(process.cwd(), "assets/fonts");
const [serif, serifItalic, mono, sans] = await Promise.all([
  readFile(join(dir, "InstrumentSerif-Regular.ttf")),
  readFile(join(dir, "InstrumentSerif-Italic.ttf")),
  readFile(join(dir, "GeistMono-Regular.ttf")),
  readFile(join(dir, "Geist-Medium.ttf")),
]);

export const ogFonts = [
  { name: "Instrument Serif", data: serif, style: "normal" as const, weight: 400 as const },
  { name: "Instrument Serif", data: serifItalic, style: "italic" as const, weight: 400 as const },
  { name: "Geist Mono", data: mono, style: "normal" as const, weight: 400 as const },
  { name: "Geist", data: sans, style: "normal" as const, weight: 500 as const },
];

const host = new URL(site.url).host;

/** Common frame: mono label top-left, domain top-right, content at the bottom. */
export function OgFrame({
  label,
  background,
  color,
  muted,
  children,
}: {
  label: string;
  background: string;
  color: string;
  muted: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background,
        color,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "Geist Mono",
          fontSize: 22,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: muted,
        }}
      >
        <span>{label}</span>
        <span>{host}</span>
      </div>
      {children}
    </div>
  );
}
