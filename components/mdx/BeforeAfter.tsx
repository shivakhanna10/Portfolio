import { assetExists } from "@/lib/assets";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

/** <BeforeAfter before after alt />: draggable, keyboard-operable comparison. */
export function BeforeAfter({ before, after, alt }: { before: string; after: string; alt: string }) {
  return (
    <BeforeAfterSlider
      before={{ src: before, exists: assetExists(before) }}
      after={{ src: after, exists: assetExists(after) }}
      alt={alt}
    />
  );
}
