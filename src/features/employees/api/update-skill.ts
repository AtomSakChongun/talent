import { apiFetch } from "@/lib/api-client";

// PUT /skillmatrix/{id} — change a skill's proficiency and/or verification.
// Fields left out stay as they are. The backend checks who may do what: an
// owner can only lower their own level; raising or verifying takes their
// team lead or a manager.
export async function updateSkill(
  matrixId: number,
  changes: { proficiency_id?: number; is_verified?: boolean },
): Promise<void> {
  await apiFetch<unknown>(`/skillmatrix/${matrixId}`, {
    method: "PUT",
    body: changes,
  });
}
