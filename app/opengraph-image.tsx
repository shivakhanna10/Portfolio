import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = `${site.name}, ${site.role}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <OgFrame label={`${site.location.city}, ${site.location.country}`} background="#0B0B0C" color="#EDEDEF" muted="#8A8A93">
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Instrument Serif", fontSize: 168, lineHeight: 0.92, letterSpacing: "-0.035em" }}>
            {site.name}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 40, fontFamily: "Geist Mono", fontSize: 26, color: "#8A8A93", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            <div style={{ width: 14, height: 14, borderRadius: 14, background: "#FF6B3D" }} />
            {site.role}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: ogFonts },
  );
}
