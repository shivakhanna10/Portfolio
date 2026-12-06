import Image from "next/image";
import type { Project } from "@/content/types";
import { Placeholder } from "./Placeholder";

/**
 * A project's cover, or its generated placeholder when the file is missing.
 * `hasCover` is resolved on the server (lib/assets.ts) so this stays pure and
 * usable from client components too. Fills its positioned parent.
 */
export function ProjectCover({
  project,
  hasCover,
  sizes,
  priority = false,
  size,
}: {
  project: Pick<Project, "title" | "accent" | "cover">;
  hasCover: boolean;
  sizes: string;
  priority?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  if (!hasCover) return <Placeholder title={project.title} accent={project.accent} size={size} />;
  return (
    <Image
      src={project.cover}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
    />
  );
}
