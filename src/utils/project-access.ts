import type { Project, UserRole } from "@/types/models";

// These only decide what to show; the backend checks every request.

export function canManageProjects(role: UserRole) {
  return role === "Lead" || role === "Manager";
}

/** Edit, delete, staff or end a project. */
export function canChangeProject(
  role: UserRole,
  project: Pick<Project, "status">,
) {
  return canManageProjects(role) && project.status !== "Completed";
}
