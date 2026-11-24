"use client";

import { useRouter } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useProjects } from "@/stores/projects-store";
import type { Project } from "@/types/models";
import { ProjectForm, type JobPosition } from "./project-form";

export function EditProject({
  project: loaded,
  jobPositions,
}: {
  project: Project;
  /** From the backend; null when they couldn't be loaded. */
  jobPositions: JobPosition[] | null;
}) {
  const router = useRouter();
  const { projects, updateProject } = useProjects();
  // Follows the store, so ending the project elsewhere closes the form.
  const project = projects.find((item) => item.id === loaded.id) ?? loaded;
  const href = paths.project(project.id);

  return (
    <>
      <BackLink href={href} label={`Back to ${project.name}`} />
      <PageHeader
        title="Edit project"
        description="Changes apply to matching straight away. The skills you leave here replace the old list."
      />
      {project.status === "Completed" ? (
        <div className="card empty-state">
          <h2>This project has ended</h2>
          <p>Ended projects are kept as they were and can’t be edited.</p>
        </div>
      ) : (
        <ProjectForm
          project={project}
          jobPositions={jobPositions}
          onSubmit={async (input) => {
            const result = await updateProject(project.id, input);
            if (result.ok) router.push(href);
            return result;
          }}
        />
      )}
    </>
  );
}
