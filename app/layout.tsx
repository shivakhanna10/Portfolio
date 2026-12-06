import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content/site";
import { getPosts } from "@/lib/content";
import { getNow } from "@/lib/now";
import { assetExists } from "@/lib/assets";
import { featuredProjects, getSections, initials } from "@/lib/site";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { PaletteProvider } from "@/components/PaletteProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { ClientBoot } from "@/components/ClientBoot";
import { Preloader } from "@/components/motion/Preloader";
import { Cursor } from "@/components/motion/Cursor";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import "./globals.css";

// Preload only what's above the fold: the regular serif (hero name), Geist (UI)
// and Geist Mono (hero metadata, which Lighthouse picks as LCP because the name
// starts clipped for its entrance). Italic accents live below the fold, so they
// swap in later without competing for bandwidth.
const display = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: "normal",
  subsets: ["latin"],
  display: "swap",
});

const displayItalic = Instrument_Serif({
  variable: "--font-instrument-italic",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  display: "swap",
});

// Geist is a variable font, so one file covers the 400/500/600 weights we use.
const sans = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });

const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · ${site.role}`, template: `%s · ${site.name}` },
  description: site.tagline,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/writing/rss.xml", title: `${site.name} · Writing` }] },
  },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "/" },
  twitter: {
    card: "summary_large_image",
    creator: site.socials.x ? `@${site.socials.x.split("/").pop()}` : undefined,
  },
};

// Every route must be fully prerendered (spec: static generation everywhere).
// The build fails if anything introduces request-time rendering.
export const ensureStatic = "navigation";

export const viewport: Viewport = {
  themeColor: [{ color: "#0B0B0C" }],
  colorScheme: "dark light",
};

// Runs during HTML parsing: marks JS as available (gates reveal animations so
// content is never hidden without JS) and records the platform for ⌘K vs Ctrl K.
const BOOT = `(function(){var d=document.documentElement;d.classList.add("js");try{if(sessionStorage.getItem("intro-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("intro-seen")}catch(e){}try{var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||"";d.setAttribute("data-platform",/mac|iphone|ipad|ipod/i.test(p)?"mac":"other")}catch(e){}})()`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const now = new Date(await getNow());
  const posts = getPosts();
  const sections = getSections(posts.length);
  const nav = sections.filter((s) => s.inNav).map(({ id, label }) => ({ id, label }));

  const paletteData = {
    sections: sections.map(({ id, label }) => ({ id, label })),
    hasWriting: posts.length > 0,
    projects: featuredProjects.map(({ slug, title, year }) => ({ slug, title, year })),
    email: site.email,
    resumeUrl: assetExists(site.resumeUrl) ? site.resumeUrl : null,
    github: site.socials.github || null,
    linkedin: site.socials.linkedin || null,
  };

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${displayItalic.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <ThemeProvider>
          <ToastProvider>
            <PaletteProvider data={paletteData}>
              <Preloader name={site.name} role={site.role} place={`${site.location.city}, ${site.location.country}`} />
              <ScrollProgress />
              <a href="#content" className="skip-link">
                Skip to content
              </a>
              <Header nav={nav} monogram={initials} name={site.name} />
              <main id="content" tabIndex={-1} className="outline-none">
                {children}
              </main>
              <Footer buildYear={now.getFullYear()} />
            </PaletteProvider>
          </ToastProvider>
        </ThemeProvider>
        <div className="grain" aria-hidden="true" />
        <Cursor />
        <RevealObserver />
        <ClientBoot />
        {/* The insights script only exists on Vercel; elsewhere it would 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
