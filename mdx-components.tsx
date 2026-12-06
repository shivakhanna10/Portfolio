import type { MDXComponents } from "mdx/types";
import { Metric, Metrics } from "@/components/mdx/Metric";
import { Figure } from "@/components/mdx/Figure";
import { BeforeAfter } from "@/components/mdx/BeforeAfter";
import { Callout } from "@/components/mdx/Callout";
import { CodeBlock } from "@/components/mdx/CodeBlock";
import { MdxLink } from "@/components/mdx/MdxLink";

// Available in every .mdx file without imports.
const components = {
  Metric,
  Metrics,
  Figure,
  BeforeAfter,
  Callout,
  pre: CodeBlock,
  a: MdxLink,
  img: ({ src, alt }) => <Figure src={typeof src === "string" ? src : ""} alt={alt ?? ""} />,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
