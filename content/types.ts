// Shared content types. Every piece of personal content is typed here and
// authored in content/site.ts (config) or content/**/*.mdx (long-form).

/** "YYYY-MM" month string, e.g. "2021-06". */
export type YearMonth = `${number}-${string}`;

export interface Location {
  city: string;
  country: string;
  /** IANA timezone, e.g. "Europe/Lisbon". Drives the live clock. */
  timezone: string;
}

export interface Availability {
  open: boolean;
  label: string;
}

/** Empty string hides the link everywhere (footer, palette, JSON-LD). */
export interface Socials {
  github: string;
  linkedin: string;
  x: string;
  dribbble: string;
}

export interface Currently {
  building: string;
  reading: string;
  learning: string;
}

export interface Stat {
  label: string;
  /** "auto" = computed years since `careerStartYear`. */
  value: number | "auto";
  suffix?: string;
}

export interface Project {
  slug: string;
  title: string;
  year: number;
  role: string;
  client: string;
  summary: string;
  /** The single most important line on the page. Never truncated. */
  outcome: string;
  stack: string[];
  /** Hex color used for the project's placeholder, OG image and case-study accent. */
  accent: `#${string}`;
  /** Path under public/. A missing file renders a generated <Placeholder>. */
  cover: string;
  /** What the cover shows; defaults to "<title>, home page". */
  coverAlt?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured?: boolean;
  /** Résumé bullets: specific, measured, past tense. Shown on /resume and the PDF. */
  highlights?: string[];
  /** Short label shown on the work card, e.g. "Client work" or "Internship". */
  kind?: string;
}

export interface Experience {
  company: string;
  role: string;
  /** "Freelance", "Internship"… shown as a small tag. */
  type?: string;
  start: YearMonth;
  /** null = current role. */
  end: YearMonth | null;
  /** Leave out when unknown; the comma or dot before it disappears too. */
  location?: string;
  highlights: string[];
}

export interface Education {
  degree: string;
  school: string;
  location: string;
  start: number;
  end: number;
  /** e.g. "CGPA 8.2". */
  grade?: string;
}

export interface Achievement {
  /** Big figure or short label, e.g. "2×" or "95.14". */
  metric: string;
  title: string;
  detail: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  title: string;
  /** Path under public/. Falls back to initials when missing. */
  avatar?: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  role: string;
  tagline: string;
  location: Location;
  availability: Availability;
  email: string;
  url: string;
  /** Path under public/ or absolute URL. Empty string (or a missing local file) hides it. */
  resumeUrl: string;
  /** Years of experience is ALWAYS computed from this, never typed. */
  careerStartYear: number;
  socials: Socials;
  bio: string[];
  currently: Currently;
  stats: Stat[];
  projects: Project[];
  experience: Experience[];
  toolbox: Record<string, string[]>;
  testimonials: Testimonial[];
  education: Education[];
  achievements: Achievement[];
  /** Résumé-only details. Printed in the PDF, never rendered on the website. */
  resume: {
    phone: string;
    summary: string;
  };
}

/** Frontmatter shared by case studies and posts, validated with Zod in lib/content.ts. */
export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date, "YYYY-MM-DD". */
  date: string;
  tags: string[];
  readingTime: number;
}

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}
