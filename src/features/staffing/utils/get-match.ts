import type { Employee, Project } from "@/types/models";
import type { Match } from "../types";

// Free capacity is judged by how many projects someone is already on:
// 0 → 20 points, 1 → 12, 2 → 4, 3 or more → 0.
export function capacityScore(activeProjects: number) {
  return Math.max(0, 20 - activeProjects * 8);
}

export function getMatch(
  employee: Employee,
  project: Project,
  activeProjects = 0,
): Match {
  const matched = project.skills.filter((skill) =>
    employee.skills.includes(skill),
  );
  const skillScore = project.skills.length
    ? matched.length / project.skills.length
    : 0;
  const roleBoost = employee.role
    .toLowerCase()
    .includes(project.role.split(" ")[0].toLowerCase())
    ? 10
    : 0;
  const parts = {
    skills: Math.round(skillScore * 60),
    capacity: capacityScore(activeProjects),
    experience: Math.min(employee.experience, 10),
    role: roleBoost,
  };
  const score = Math.min(
    98,
    parts.skills + parts.capacity + parts.experience + parts.role,
  );
  return { employee, score, matched, activeProjects, parts };
}
