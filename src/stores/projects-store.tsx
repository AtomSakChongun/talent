"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { ActionResult } from "@/types/action-result";
import type { Project, ProjectInput } from "@/types/models";
import { isStale } from "@/utils/action-failure";

/**
 * Server calls, passed in by the app so this shared store doesn't import a
 * feature.
 */
export type ProjectActions = {
  create: (input: ProjectInput) => Promise<ActionResult<Project>>;
  update: (id: number, input: ProjectInput) => Promise<ActionResult<Project>>;
  remove: (id: number) => Promise<ActionResult>;
  end: (id: number) => Promise<ActionResult<Project>>;
};

type ProjectsStore = {
  projects: Project[];
  /** The latest load from the server failed. */
  loadFailed: boolean;
  /** Undefined while there are no projects. */
  selectedProject: Project | undefined;
  selectProject: (id: number) => void;
  createProject: (input: ProjectInput) => Promise<ActionResult<Project>>;
  updateProject: (
    id: number,
    input: ProjectInput,
  ) => Promise<ActionResult<Project>>;
  deleteProject: (id: number) => Promise<ActionResult>;
  endProject: (id: number) => Promise<ActionResult<Project>>;
};

const ProjectsContext = createContext<ProjectsStore | null>(null);

// Projects live on the backend; this holds the latest copy and keeps every
// screen in step. Nothing changes here until the backend has answered.
export function ProjectsProvider({
  initialProjects,
  actions,
  children,
}: {
  /** Null when they couldn't be loaded. */
  initialProjects: Project[] | null;
  actions: ProjectActions;
  children: ReactNode;
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects ?? []);
  const [selectedId, setSelectedId] = useState(initialProjects?.[0]?.id);
  // A refresh brings the server's latest list; a failed one keeps ours.
  const [fromServer, setFromServer] = useState(initialProjects);
  if (initialProjects !== fromServer) {
    setFromServer(initialProjects);
    if (initialProjects) setProjects(initialProjects);
  }
  const selectedProject =
    projects.find((project) => project.id === selectedId) ?? projects[0];

  // Apply the answer, then reload what it changed elsewhere (assignments,
  // counts). Also reload when someone else got there first.
  function settle<T>(result: ActionResult<T>, apply: (value: T) => void) {
    if (result.ok) apply(result.value);
    if (result.ok || isStale(result)) router.refresh();
    return result;
  }

  const replace = (project: Project) =>
    setProjects((current) =>
      current.map((item) => (item.id === project.id ? project : item)),
    );

  async function createProject(input: ProjectInput) {
    return settle(await actions.create(input), (project) => {
      setProjects((current) => [project, ...current]);
      setSelectedId(project.id);
    });
  }

  async function updateProject(id: number, input: ProjectInput) {
    return settle(await actions.update(id, input), replace);
  }

  async function deleteProject(id: number) {
    return settle(await actions.remove(id), () =>
      setProjects((current) => current.filter((item) => item.id !== id)),
    );
  }

  async function endProject(id: number) {
    return settle(await actions.end(id), replace);
  }

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        loadFailed: initialProjects === null,
        selectedProject,
        selectProject: setSelectedId,
        createProject,
        updateProject,
        deleteProject,
        endProject,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const store = useContext(ProjectsContext);
  if (!store)
    throw new Error("useProjects must be used within ProjectsProvider");
  return store;
}
