import { site } from "@/content/site";
import { regionCode } from "@/lib/region";
import { assetExists } from "@/lib/assets";
import { featuredProjects, initials, socialLinks } from "@/lib/site";
import { EditorialHero, type HeroBook, type HeroLetter } from "@/components/hero/EditorialHero";

/** Darkens a hex colour towards black: k = 0 keeps it, 1 is black. */
function deepen(hex: string, k: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - k)));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Breaks a title into short cover lines (greedy, about 10 characters each). */
function coverLines(title: string) {
  const lines: string[] = [];
  for (const word of title.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length <= 11) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The optimised (~640px) version of a public screenshot, for the book covers. */
const shot = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`;

const LETTER: HeroLetter = {
  eyebrow: "A note to my next team",
  greeting: "Dear next team,",
  stamp: "Signed",
  postmark: site.location.city,
  seal: initials,
  sealing: "Sealed and sent",
  counter: "Note",
  messages: [
    "I ship the unglamorous parts properly: loading states, empty pages and errors.",
    "I write pull requests you can review in five minutes, and I explain the why.",
    "I measure before I optimise, and I say so when I am guessing.",
    "I leave every codebase a little easier to work in than I found it.",
  ],
};

export function Hero() {
  const [first = site.name, ...rest] = site.name.split(/\s+/).filter(Boolean);
  const country = regionCode(site.location.country) ?? site.location.country;

  const books: HeroBook[] = featuredProjects.map((p, i) => ({
    slug: p.slug,
    title: p.title,
    label: `${p.kind ?? p.role} · ${p.year}`,
    coverLines: coverLines(p.title),
    topics: p.stack.slice(0, 2),
    shot: assetExists(p.cover) ? shot(p.cover) : null,
    colors: { cover: deepen(p.accent, 0.62), type: "#f6f4f0", spine: p.accent },
    chapter: `Case study ${String(i + 1).padStart(2, "0")}`,
    chapterTitle: p.kind ?? p.title,
    text: `${p.outcome}.`,
  }));

  const links = [
    ...socialLinks.map((s) => ({ label: s.label, href: s.href, external: true })),
    { label: "Résumé", href: "/resume" },
    { label: "Email", href: `mailto:${site.email}` },
  ];

  return (
    <EditorialHero
      name={{ first, last: rest.join(" ") }}
      intro={{
        roles: [site.role, `${site.location.city}, ${country}`],
        headline: ["Full-stack web apps,", "from the database", "to the last animation."],
        description: `I design them, build them and ship them to production. ${
          site.availability.open ? `${site.availability.label}.` : "Currently booked."
        }`,
      }}
      portrait={{ src: "/hero/figure.webp", alt: `${site.name} as a figurine`, width: 720, height: 1440 }}
      books={books}
      letter={LETTER}
      socialLinks={links}
    />
  );
}
