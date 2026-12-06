# Personal portfolio

An editorial, statically generated portfolio built with Next.js 16 (App Router,
Cache Components), Tailwind CSS v4, MDX and Motion. Every personal detail comes
from one file, `content/site.ts`, so rebranding the site means editing that file
and nothing else.

## Quick start

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command         | What it does                                    |
| --------------- | ----------------------------------------------- |
| `npm run dev`   | Local development with hot reload               |
| `npm run build` | Production build (type-checks; fails on errors) |
| `npm run start` | Serve the production build                      |
| `npm run lint`  | ESLint (`next build` no longer lints in v16)    |

Every route is fully prerendered. The root layout sets
`ensureStatic = "navigation"`, so `next build` fails if a change would
introduce request-time rendering.

## Make it yours: `content/site.ts`

All copy, links, projects, roles and testimonials live in `content/site.ts`,
typed by `SiteConfig` in `content/types.ts`. Components never hard-code
personal data.

- **Computed values.** Years of experience comes from `careerStartYear`; never
  type it. Role durations, the copyright year, reading times and the
  "from 2023 to 2026" range under Selected work are all calculated too.
- **Empty means hidden.** An empty social URL (`dribbble: ""`) hides that link
  everywhere. An empty `testimonials` array, or no posts, removes the section,
  its nav link and its palette entry, and the remaining sections renumber.
- **Featured projects.** Projects with `featured: true` appear on the home page.
  If none are featured, all are shown.
- **Availability.** `availability.open: false` swaps the pulsing badge for a
  static "Currently booked".

## Images

Drop files into `public/` at the paths `site.ts` references:

| Asset                | Path                                                     |
| -------------------- | -------------------------------------------------------- |
| Project cover (16:9) | `public/work/<slug>/cover.jpg`                           |
| Portrait (4:5)       | `public/portrait.{jpg,png,webp}`                         |
| Testimonial avatars  | `public/testimonials/<name>.jpg`                         |
| Résumé               | `public/shiva-khanna-resume.pdf` (whatever `resumeUrl` is) |

Until a file exists, the site renders a generated placeholder: a gradient in
the project's accent with its title in the display font. Avatars fall back to
initials. The résumé link (and its command-palette action) stays hidden until
the PDF exists. Adding the file is the only change needed; no code edits. All
images go through `next/image` (AVIF/WebP).

## Add a case study

1. Add the project to `projects` in `content/site.ts`.
2. Copy `content/work/_template.mdx` to `content/work/<slug>.mdx` (the slug must
   match). Files starting with `_` are never published.
3. Write it. The recommended headings are Overview, The Problem, Process,
   The Solution and Results.

If the MDX file is missing, `/work/<slug>` still builds from the `site.ts`
fields and shows a "Full case study coming soon" note.

Each case study recolors itself with the project's `accent`. The accent is only
used for UI if it reaches 3:1 contrast against that theme's background, and only
for text at 4.5:1; otherwise the site accent is used (see `lib/color.ts`).

## Add a post

Copy `content/writing/_template.mdx` to `content/writing/<slug>.mdx`:

```mdx
---
title: What I learned shipping a news portal
description: One sentence for listings, RSS and social previews.
date: 2026-10-08
tags: [mern, deployment]
---
```

Frontmatter is validated with Zod at build time, and a typo fails the build
with a readable message. `draft: true` hides a post in production. H2 and H3
headings build the table of contents. Reading time is words ÷ 230, rounded up.
Posts also appear in `/writing/rss.xml` and the sitemap automatically.

### MDX components

These are available in every case study and post without imports:

```mdx
<Metric value="40%" label="Lower media latency" />

<Metrics>
  <Metric value="300+" label="Registered users" />
  <Metric value="<200ms" label="Response time" />
</Metrics>

<Figure src="/work/reelspro/upload-flow.jpg" alt="Describe the image" caption="Mono caption" wide />

<BeforeAfter before="/work/reelspro/before.jpg" after="/work/reelspro/after.jpg" alt="What changed" />

<Callout title="Optional label">An aside on a surface card.</Callout>
```

Fenced code blocks are highlighted at build time with Shiki (light and dark
themes follow the site theme) and get a copy button.

## Contact form

The form posts to a Server Action (`app/actions/contact.ts`) validated with Zod
on both client and server, with a hidden honeypot that silently drops bots.

| Variable             | Purpose                                                        |
| -------------------- | -------------------------------------------------------------- |
| `RESEND_API_KEY`     | Resend API key                                                 |
| `CONTACT_TO_EMAIL`   | Where enquiries are delivered                                  |
| `CONTACT_FROM_EMAIL` | Optional verified sender; defaults to `onboarding@resend.dev`  |

Copy `.env.example` to `.env.local` for local development. Without
`RESEND_API_KEY` and `CONTACT_TO_EMAIL`, submissions are logged on the server
and the visitor still sees the success state, so the site works in development.

## Deploy to Vercel

1. Push this folder to a Git repository.
2. Import it at [vercel.com/new](https://vercel.com/new). The defaults work as-is.
3. Add the environment variables above under **Settings → Environment Variables**.
4. Set `url` in `content/site.ts` to your production domain. It drives
   canonical URLs, Open Graph images, the sitemap, RSS and JSON-LD.

Vercel Web Analytics loads only when built on Vercel, so self-hosted builds
don't request a script that doesn't exist.

**Date-based values refresh on each deploy.** Years of experience, the
current-role duration and the copyright year are captured at build time so
every page stays static. The browser corrects the copyright year and the
years-shipping counter on its own, so redeploy now and then (or add a monthly
deploy hook) to keep the rest current.

## Project map

```text
app/            routes, metadata, OG images, sitemap, robots, RSS, Server Action
components/
  sections/     home sections (Hero, Work, About, Experience, Toolbox, …)
  layout/       Header, MobileMenu, Footer
  mdx/          Metric, Figure, BeforeAfter, Callout, CodeBlock
  ui/           Placeholder, SectionHeader, LocalTime, Toast, Magnetic, …
content/        site.ts (all personal data), types.ts, work/*.mdx, writing/*.mdx
lib/            content loading, dates, color contrast, motion tokens, helpers
assets/fonts/   TTFs used only by the Open Graph image renderer (SIL OFL)
```

Design tokens (colors, type scale, motion, grid) live once in
`app/globals.css`, and `lib/motion.ts` mirrors the motion tokens for JS.
