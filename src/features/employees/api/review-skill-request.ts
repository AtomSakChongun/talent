import { apiFetch } from "@/lib/api-client";
import type { SkillRequestResponse } from "./skill-request-response";

// PUT /skill-requests/{id} — a lead or manager answers. Approving also
// updates the skill's proficiency on the backend.
export async function reviewSkillRequest(
  id: number,
  status: "approved" | "declined",
): Promise<SkillRequestResponse> {
  return apiFetch<SkillRequestResponse>(`/skill-requests/${id}`, {
    method: "PUT",
    body: { status },
  });
}
