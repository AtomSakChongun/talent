import { apiFetch } from "@/lib/api-client";

// DELETE /projects/{id} — only projects nobody was ever invited to.
export async function deleteProject(id: number): Promise<null> {
  await apiFetch<void>(`/projects/${id}`, { method: "DELETE" });
  return null;
}
