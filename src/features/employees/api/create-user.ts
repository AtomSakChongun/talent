import { apiFetch } from "@/lib/api-client";

// POST /users/
export type CreateUserRequest = {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role_id: number;
  level_id: number;
  description: string;
  /** Only employees report to a team lead; leads and managers send null. */
  team_leader_id: number | null;
  experience: number;
};

export async function createUser(body: CreateUserRequest): Promise<unknown> {
  return apiFetch<unknown>("/users/", { method: "POST", body });
}
