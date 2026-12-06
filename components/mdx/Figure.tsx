import Image from "next/image";
import { assetExists } from "@/lib/assets";
import { Placeholder } from "@/components/ui/Placeholder";

/**
 * <Figure src alt caption wide? />: an image with a mono caption. `wide`
 * breaks out to the full container width. Missing files render a generated
 * placeholder in the page's accent.
 */
export function Figure({
  src,
  alt,
  caption,
  wide = false,
  width = 1600,
  height = 900,
}: {
  src: string;
  alt: string;
  caption?: string;
  wide?: boolean;
  width?: number;
  height?: number;
}) {
  const exists = assetExists(src);
  return (
    <figure className={wide ? "breakout" : undefined}>
      <div className="relative overflow-hidden rounded-md bg-surface" style={{ aspectRatio: `${width} / ${height}` }}>
        {exists ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={wide ? "(min-width: 1280px) 1184px, 100vw" : "(min-width: 768px) 680px, 100vw"}
            className="object-cover"
          />
        ) : (
          <>
            <Placeholder title={caption ?? alt} accent="var(--accent)" size="sm" />
            <span className="sr-only">{alt}</span>
          </>
        )}
      </div>
      {caption ? <figcaption className="text-mono-sm mt-4 normal-case tracking-normal text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
