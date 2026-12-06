// Values derived from content/site.ts. Nothing here is personal data; it only
// shapes what site.ts provides, so editing site.ts alone rebrands the site.
import { site } from "@/content/site";
import type { Project, Socials } from "@/content/types";

export const initials = site.name
  .split(/\s+/)
  .filter(Boolean)
  .map((part) => part[0]!.toUpperCase())
  .slice(0, 2)
  .join("");

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0]!.toUpperCase())
    .slice(0, 2)
    .join("");
}

const SOCIAL_LABELS: Record<keyof Socials, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  x: "X",
  dribbble: "Dribbble",
};

export const socialLinks = (Object.keys(site.socials) as (keyof Socials)[])
  .filter((key) => site.socials[key].trim() !== "")
  .map((key) => ({ key, label: SOCIAL_LABELS[key], href: site.socials[key] }));

export const featuredProjects: Project[] = (() => {
  const featured = site.projects.filter((p) => p.featured);
  return featured.length ? featured : site.projects;
})();

export function projectYearRange(projects: Project[]): { earliest: number; latest: number } {
  const years = projects.map((p) => p.year);
  return { earliest: Math.min(...years), latest: Math.max(...years) };
}

/** Next project in site order, looping from last to first. */
export function nextProject(slug: string): Project | null {
  if (site.projects.length < 2) return null;
  const i = site.projects.findIndex((p) => p.slug === slug);
  return site.projects[(i + 1) % site.projects.length]!;
}

export function getProject(slug: string): Project | undefined {
  return site.projects.find((p) => p.slug === slug);
}

export type SectionId =
  | "work"
  | "about"
  | "experience"
  | "toolbox"
  | "achievements"
  | "testimonials"
  | "writing"
  | "contact";

export interface SectionInfo {
  id: SectionId;
  label: string;
  /** Appears in the pill nav. */
  inNav: boolean;
}

/**
 * Home sections in page order, with empty ones removed so their header,
 * index number and nav link all disappear together.
 */
export function getSections(postCount: number): (SectionInfo & { index: string })[] {
  const all: (SectionInfo & { visible: boolean })[] = [
    { id: "about", label: "About", inNav: true, visible: site.bio.length > 0 },
    { id: "work", label: "Work", inNav: true, visible: site.projects.length > 0 },
    { id: "experience", label: "Experience", inNav: true, visible: site.experience.length > 0 },
    { id: "toolbox", label: "Skills", inNav: true, visible: Object.keys(site.toolbox).length > 0 },
    { id: "achievements", label: "Achievements", inNav: false, visible: site.achievements.length > 0 },
    { id: "testimonials", label: "Kind words", inNav: false, visible: site.testimonials.length > 0 },
    { id: "writing", label: "Writing", inNav: true, visible: postCount > 0 },
    { id: "contact", label: "Contact", inNav: true, visible: true },
  ];
  // The hero is always 01, so visible sections are numbered from 02.
  return all
    .filter((s) => s.visible)
    .map(({ id, label, inNav }, i) => ({ id, label, inNav, index: String(i + 2).padStart(2, "0") }));
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}
