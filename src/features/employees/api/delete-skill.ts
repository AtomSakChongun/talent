import { apiFetch } from "@/lib/api-client";

// DELETE /skillmatrix/{id} — removes the skill and any level requests on it.
// Allowed for the owner, their team lead, or a manager.
export async function deleteSkill(matrixId: number): Promise<void> {
  await apiFetch<void>(`/skillmatrix/${matrixId}`, { method: "DELETE" });
}
