import { skillProfiles } from "@/lib/mock-db";
import type { EmployeeSkill } from "@/types/models";

export async function getSkillProfiles(): Promise<
  Record<number, EmployeeSkill[]>
> {
  return skillProfiles;
}
