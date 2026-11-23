import { cache } from "react";
import { apiFetch } from "@/lib/api-client";
import {
  SKILL_LEVELS,
  type EmployeeSkill,
  type SkillLevel,
} from "@/types/models";
import { getEmployees } from "./get-employees";

type SkillMatrixResponse = {
  id: number;
  name: string;
  user_id: number;
  category_name: string | null;
  proficiency_name?: string | null;
  is_verified: boolean;
  is_development_goal?: boolean;
  created_at: string;
  updated_at: string;
}[];

// "expert" is Expert; no proficiency yet counts as the lowest level.
export function levelOf(name: string | null | undefined): SkillLevel {
  const key = name?.trim().toLowerCase();
  return (
    SKILL_LEVELS.find((level) => level.toLowerCase() === key) ?? SKILL_LEVELS[0]
  );
}

export async function getSkillsOf(userId: number): Promise<EmployeeSkill[]> {
  try {
    const skills = await apiFetch<SkillMatrixResponse>(
      `/skillmatrix/user/${userId}`,
    );
    return skills.map((skill) => ({
      matrixId: skill.id,
      name: skill.name.trim(),
      category: skill.category_name?.trim() ?? "",
      level: levelOf(skill.proficiency_name),
      verified: skill.is_verified,
      goal: skill.is_development_goal ?? false,
    }));
  } catch (error) {
    console.error(`GET /skillmatrix/user/${userId} failed`, error);
    return [];
  }
}

export const getSkillProfiles = cache(
  async (): Promise<Record<number, EmployeeSkill[]>> => {
    const employees = await getEmployees();
    const lists = await Promise.all(
      employees.map((employee) => getSkillsOf(employee.id)),
    );
    return Object.fromEntries(
      employees.map((employee, index) => [employee.id, lists[index]]),
    );
  },
);
