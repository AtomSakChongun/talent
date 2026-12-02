"use client";

import { useRouter } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useProjects } from "@/stores/projects-store";
import type { Project } from "@/types/models";
import { ProjectForm, type JobPosition } from "./project-form";
import { useLocale } from "@/stores/locale-store";

export function EditProject({
  project: loaded,
  jobPositions,
}: {
  project: Project;
  /** From the backend; null when they couldn't be loaded. */
  jobPositions: JobPosition[] | null;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const { projects, updateProject } = useProjects();
  // Follows the store, so ending the project elsewhere closes the form.
  const project = projects.find((item) => item.id === loaded.id) ?? loaded;
  const href = paths.project(project.id);

  return (
    <>
      <BackLink
        href={href}
        label={t("common.backTo", { name: project.name })}
      />
      <PageHeader
        title={t("editProject.title")}
        description={t("editProject.lede")}
      />
      {project.status === "Completed" ? (
        <div className="card empty-state">
          <h2>{t("editProject.endedTitle")}</h2>
          <p>{t("editProject.endedBody")}</p>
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
