import Link from "next/link";
import type { Project } from "@/content/types";
import { ProjectCover } from "@/components/ui/ProjectCover";

/** Full-width link to the next case study; its cover wipes in on hover/focus. */
export function NextProject({ project, hasCover }: { project: Project; hasCover: boolean }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group relative block overflow-hidden border-t border-border"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-[clip-path] duration-[800ms] ease-out-expo [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0_0_0_0)] group-focus-visible:[clip-path:inset(0_0_0_0)]"
      >
        <ProjectCover project={project} hasCover={hasCover} sizes="100vw" size="sm" />
        <div className="absolute inset-0 bg-black/45" />
      </div>
      <div className="container-site relative py-24 lg:py-40">
        <p className="text-mono-sm text-muted transition-colors duration-[420ms] group-hover:text-white/80">
          Next project <span aria-hidden="true">→</span>
        </p>
        <p
          className="mt-4 font-display transition-colors duration-[420ms] group-hover:text-white"
          style={{ fontSize: "clamp(56px, 12vw, 200px)", lineHeight: 0.92, letterSpacing: "-0.035em" }}
        >
          {project.title}
        </p>
      </div>
    </Link>
  );
}
