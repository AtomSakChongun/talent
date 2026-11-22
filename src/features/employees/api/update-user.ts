import { apiFetch } from "@/lib/api-client";
import type { UserFields } from "./create-user";

// PUT /users/{id} — sends every field, not just the changed ones.
export type UpdateUserRequest = UserFields;

export async function updateUser(
  id: number,
  body: UpdateUserRequest,
): Promise<unknown> {
  return apiFetch<unknown>(`/users/${id}`, { method: "PUT", body });
}
