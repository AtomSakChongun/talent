"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { canManageProjects } from "@/utils/project-access";
import { ProjectForm, type JobPosition } from "./project-form";
import { ProjectList } from "./project-list";
import { useLocale } from "@/stores/locale-store";

export function ProjectRequirements({
  jobPositions,
}: {
  /** From the backend; null when they couldn't be loaded. */
  jobPositions: JobPosition[] | null;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const { role } = useRole();
  const { projects, loadFailed, createProject, selectProject } = useProjects();
  const [wantsCreate, setCreating] = useState(false);
  // Next keeps this page mounted after navigating away, so start a fresh
  // form once a project is created.
  const [formKey, setFormKey] = useState(0);
  const canManage = canManageProjects(role);
  const creating = wantsCreate && canManage;

  return (
    <>
      <PageHeader
        title={t("projects.title")}
        description={t("projects.lede")}
        action={
          canManage &&
          !creating && (
            <button
              className="button primary"
              onClick={() => setCreating(true)}
            >
              <Icon name="plus" />
              {t("dashboard.newProject")}
            </button>
          )
        }
      />
      <div className="tabs">
        <button
          className={!creating ? "active" : ""}
          onClick={() => setCreating(false)}
        >
          {t("projects.all")} <span>{projects.length}</span>
        </button>
      </div>
      {creating ? (
        <ProjectForm
          key={formKey}
          jobPositions={jobPositions}
          onSubmit={async (input) => {
            const result = await createProject(input);
            if (result.ok) {
              setFormKey((key) => key + 1);
              router.push(paths.project(result.value.id));
            }
            return result;
          }}
        />
      ) : projects.length ? (
        <ProjectList projects={projects} onSelect={selectProject} />
      ) : (
        // A failed load is explained above the page, with a retry.
        !loadFailed && (
          <div className="card empty-state">
            <div className="empty-icon">
              <Icon name="briefcase" />
            </div>
            <h2>{t("projects.emptyTitle")}</h2>
            <p>{t("projects.emptyBody")}</p>
          </div>
        )
      )}
    </>
  );
}
