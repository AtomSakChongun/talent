"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useProjects } from "@/stores/projects-store";
import type { Project } from "@/types/models";
import { ProjectForm } from "./project-form";
import { ProjectList } from "./project-list";

export function ProjectRequirements() {
  const router = useRouter();
  const { projects, addProject, selectProject } = useProjects();
  const [creating, setCreating] = useState(true);

  function complete(project: Project) {
    addProject(project);
    router.push(paths.project(project.id));
  }

  return (
    <>
      <PageHeader
        title="Project requirements"
        description="Define what success looks like, then let TalentMatch find the best people."
        action={
          !creating && (
            <button
              className="button primary"
              onClick={() => setCreating(true)}
            >
              <Icon name="plus" />
              New project
            </button>
          )
        }
      />
      <div className="tabs">
        <button
          className={creating ? "active" : ""}
          onClick={() => setCreating(true)}
        >
          Create project
        </button>
        <button
          className={!creating ? "active" : ""}
          onClick={() => setCreating(false)}
        >
          All projects <span>{projects.length}</span>
        </button>
      </div>
      {creating ? (
        <ProjectForm onSubmit={complete} />
      ) : (
        <ProjectList projects={projects} onSelect={selectProject} />
      )}
    </>
  );
}
