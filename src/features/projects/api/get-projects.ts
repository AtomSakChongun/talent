import { cache } from "react";
import { apiFetch, toQuery } from "@/lib/api-client";
import type { Project } from "@/types/models";
import { toProject, type ProjectResponse } from "./project-response";

export type ProjectFilters = {
  status?: ProjectResponse["status"];
  priority?: ProjectResponse["priority"];
  search?: string;
};

/** GET /projects, newest first. Null when it couldn't be loaded. */
export async function getProjects(
  filters: ProjectFilters = {},
): Promise<Project[] | null> {
  try {
    const rows = await apiFetch<ProjectResponse[]>(
      `/projects${toQuery(filters)}`,
    );
    return rows.map(toProject);
  } catch (error) {
    console.error("GET /projects failed", error);
    return null;
  }
}

/** Everything, once per request: the layout and page titles both ask. */
export const getAllProjects = cache(() => getProjects());
