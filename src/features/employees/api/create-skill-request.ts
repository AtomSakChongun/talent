import { apiFetch } from "@/lib/api-client";
import type { SkillRequestResponse } from "./skill-request-response";

// POST /skill-requests — the owner asks to raise one of their skills.
export type CreateSkillRequestBody = {
  skill_matrix_id: number;
  to_proficiency_id: number;
};

export async function createSkillRequest(
  body: CreateSkillRequestBody,
): Promise<SkillRequestResponse> {
  return apiFetch<SkillRequestResponse>("/skill-requests", {
    method: "POST",
    body,
  });
}
