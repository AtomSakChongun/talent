import { apiFetch } from "@/lib/api-client";
import type { Project, ProjectInput } from "@/types/models";
import {
  toProject,
  toProjectBody,
  type ProjectResponse,
} from "./project-response";

// PUT /projects/{id} — replaces every field, the skills as a whole set.
export async function updateProject(
  id: number,
  input: ProjectInput,
): Promise<Project> {
  return toProject(
    await apiFetch<ProjectResponse>(`/projects/${id}`, {
      method: "PUT",
      body: toProjectBody(input),
    }),
  );
}
