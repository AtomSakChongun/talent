import { apiFetch } from "@/lib/api-client";

export type CreateSkillRequest = {
  name: string;
  user_id: number;
  category_id: number;
};

export async function createSkill(body: CreateSkillRequest): Promise<unknown> {
  return apiFetch<unknown>("/skillmatrix", { method: "POST", body });
}
