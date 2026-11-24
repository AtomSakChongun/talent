import { cache } from "react";
import { ApiError, apiFetch } from "@/lib/api-client";
import type { Project } from "@/types/models";
import { toProject, type ProjectResponse } from "./project-response";

/** GET /projects/{id}. Undefined: no such project. Null: couldn't load it. */
export const getProject = cache(
  async (id: number): Promise<Project | undefined | null> => {
    if (!Number.isInteger(id) || id < 1) return undefined;
    try {
      return toProject(await apiFetch<ProjectResponse>(`/projects/${id}`));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      console.error(`GET /projects/${id} failed`, error);
      return null;
    }
  },
);
