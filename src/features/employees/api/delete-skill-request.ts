import { apiFetch } from "@/lib/api-client";

// DELETE /skill-requests/{id} — the requester cancels while it's pending.
export async function deleteSkillRequest(id: number): Promise<void> {
  await apiFetch<void>(`/skill-requests/${id}`, { method: "DELETE" });
}
