import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { contrast } from "@/lib/color";
import { getProject } from "@/lib/site";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "Case study";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return site.projects.length ? site.projects.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

/** Project title on the project's accent, with whichever ink reads better on it. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const accent = project?.accent ?? "#FF6B3D";
  const ink = contrast(accent, "#0B0B0C") >= contrast(accent, "#FFFFFF") ? "#0B0B0C" : "#FFFFFF";
  const muted = ink === "#FFFFFF" ? "rgba(255,255,255,0.72)" : "rgba(11,11,12,0.66)";

  return new ImageResponse(
    (
      <OgFrame label={`Case study · ${project?.year ?? ""}`} background={accent} color={ink} muted={muted}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Instrument Serif", fontSize: 140, lineHeight: 0.95, letterSpacing: "-0.03em" }}>
            {project?.title ?? site.name}
          </div>
          <div style={{ marginTop: 32, fontFamily: "Geist", fontSize: 32, color: muted, maxWidth: 900 }}>
            {project?.outcome ?? site.tagline}
          </div>
          <div style={{ marginTop: 32, fontFamily: "Geist Mono", fontSize: 22, color: muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {site.name}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: ogFonts },
  );
}
