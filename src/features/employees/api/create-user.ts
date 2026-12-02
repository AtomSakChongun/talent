import { apiFetch } from "@/lib/api-client";

/** The profile fields POST /users/ and PUT /users/{id} share. */
export type UserFields = {
  email: string;
  first_name: string;
  last_name: string;
  role_id: number;
  level_id: number;
  job_position_id: number;
  description: string;
  /** Only employees report to a team lead; leads and managers send null. */
  team_leader_id: number | null;
  experience: number;
  employee_code: string | null;
  employment_type_id: number | null;
};

// POST /users/
export type CreateUserRequest = UserFields & { password: string };

/** The created user; only the id is read. */
export type CreateUserResponse = { id?: number };

export async function createUser(
  body: CreateUserRequest,
): Promise<CreateUserResponse> {
  return apiFetch<CreateUserResponse>("/users/", { method: "POST", body });
}
