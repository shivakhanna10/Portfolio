import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { getPost, getPosts } from "@/lib/content";
import { formatPostDate } from "@/lib/dates";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "Article";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);

  return new ImageResponse(
    (
      <OgFrame
        label={post ? `${formatPostDate(post.date)} · ${post.readingTime} min read` : "Writing"}
        background="#0B0B0C"
        color="#EDEDEF"
        muted="#8A8A93"
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Instrument Serif", fontSize: 104, lineHeight: 1, letterSpacing: "-0.025em", maxWidth: 1000 }}>
            {post?.title ?? `${site.name} · Writing`}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 40, fontFamily: "Geist Mono", fontSize: 24, color: "#8A8A93", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#FF6B3D" }} />
            {site.name}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: ogFonts },
  );
}
