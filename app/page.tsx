import { site } from "@/content/site";
import { getPosts } from "@/lib/content";
import { getNow } from "@/lib/now";
import { getSections, socialLinks, type SectionId } from "@/lib/site";
import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Toolbox } from "@/components/sections/Toolbox";
import { Achievements } from "@/components/sections/Achievements";
import { Marquee } from "@/components/sections/Marquee";
import { Testimonials } from "@/components/sections/Testimonials";
import { Writing } from "@/components/sections/Writing";
import { Contact } from "@/components/sections/Contact";
import { JsonLd } from "@/components/JsonLd";

// Two rows for the marquee: the headline stack, then the supporting cast.
const marqueeRows = (() => {
  const all = Object.values(site.toolbox).flat();
  const lead = ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "MongoDB", "Cloudflare Workers", "Three.js", "GSAP", "LangGraph"];
  return [lead.filter((t) => all.includes(t)), all.filter((t) => !lead.includes(t)).slice(0, 14)];
})();

export default async function HomePage() {
  const now = new Date(await getNow());
  const posts = getPosts();
  const sections = getSections(posts.length);

  const render: Record<SectionId, (index: string) => React.ReactNode> = {
    work: (i) => <Work index={i} />,
    about: (i) => <About index={i} now={now} />,
    experience: (i) => <Experience index={i} now={now} />,
    toolbox: (i) => <Toolbox index={i} />,
    achievements: (i) => <Achievements index={i} />,
    testimonials: (i) => <Testimonials index={i} />,
    writing: (i) => <Writing index={i} posts={posts} />,
    contact: (i) => <Contact index={i} />,
  };

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": `${site.url}/#person`,
          name: site.name,
          jobTitle: site.role,
          url: site.url,
          email: `mailto:${site.email}`,
          address: {
            "@type": "PostalAddress",
            addressLocality: site.location.city,
            addressCountry: site.location.country,
          },
          sameAs: socialLinks.map((s) => s.href),
        }}
      />
      <Hero />
      <Marquee rows={marqueeRows} />
      {sections.map((s) => (
        <div key={s.id}>{render[s.id](s.index)}</div>
      ))}
    </>
  );
}
