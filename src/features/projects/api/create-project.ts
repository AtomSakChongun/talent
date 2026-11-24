import { apiFetch } from "@/lib/api-client";
import type { Project, ProjectInput } from "@/types/models";
import {
  toProject,
  toProjectBody,
  type ProjectResponse,
} from "./project-response";

// POST /projects
export async function createProject(input: ProjectInput): Promise<Project> {
  return toProject(
    await apiFetch<ProjectResponse>("/projects", {
      method: "POST",
      body: toProjectBody(input),
    }),
  );
}
