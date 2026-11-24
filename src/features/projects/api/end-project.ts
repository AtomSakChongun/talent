import { apiFetch } from "@/lib/api-client";
import type { Project } from "@/types/models";
import { toProject, type ProjectResponse } from "./project-response";

// POST /projects/{id}/end — final. Accepted people become completed and
// unanswered invitations are cancelled.
export async function endProject(id: number): Promise<Project> {
  return toProject(
    await apiFetch<ProjectResponse>(`/projects/${id}/end`, { method: "POST" }),
  );
}
