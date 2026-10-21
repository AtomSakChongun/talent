"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Project } from "@/types/models";

type ProjectsStore = {
  projects: Project[];
  selectedProject: Project;
  addProject: (project: Project) => void;
  selectProject: (id: number) => void;
  updateProject: (id: number, changes: Partial<Project>) => void;
};

const ProjectsContext = createContext<ProjectsStore | null>(null);

// Client-side project list so projects created in the form show up in
// matching and assignments without a backend.
export function ProjectsProvider({
  initialProjects,
  children,
}: {
  initialProjects: Project[];
  children: ReactNode;
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [selectedId, setSelectedId] = useState(initialProjects[0]?.id);
  const selectedProject =
    projects.find((project) => project.id === selectedId) ?? projects[0];

  function addProject(project: Project) {
    setProjects((current) => [project, ...current]);
    setSelectedId(project.id);
  }

  function updateProject(id: number, changes: Partial<Project>) {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, ...changes } : project,
      ),
    );
  }

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        selectedProject,
        addProject,
        selectProject: setSelectedId,
        updateProject,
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
