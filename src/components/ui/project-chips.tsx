"use client";

import Link from "next/link";
import { paths } from "@/config/paths";
import type { Project } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

// The projects someone is on right now, each linking to its page.
export function ProjectChips({
  projects,
  empty,
}: {
  projects: Project[];
  empty?: string;
}) {
  const { t } = useLocale();
  if (!projects.length) {
    return (
      <span className="project-chips-empty">
        {empty ?? t("common.notOnProject")}
      </span>
    );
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
