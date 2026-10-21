import Link from "next/link";
import { paths } from "@/config/paths";
import type { Project } from "@/types/models";

// The projects someone is on right now, each linking to its page.
export function ProjectChips({
  projects,
  empty = "Not on a project",
}: {
  projects: Project[];
  empty?: string;
}) {
  if (!projects.length) {
    return <span className="project-chips-empty">{empty}</span>;
  }
  return (
    <ul className="project-chips">
      {projects.map((project) => (
        <li key={project.id}>
          <Link href={paths.project(project.id)}>{project.name}</Link>
        </li>
      ))}
    </ul>
  );
}
