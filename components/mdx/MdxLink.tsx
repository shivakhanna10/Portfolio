import Link from "next/link";
import type { ComponentProps } from "react";
import { isExternal } from "@/lib/site";

/** Internal links use next/link; external ones open in a new tab and end with ↗. */
export function MdxLink({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="link" {...rest}>
        {children}&nbsp;<span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("#") || href.startsWith("mailto:")) {
    return (
      <a href={href} className="link" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className="link" {...rest}>
      {children}
    </Link>
  );
}
