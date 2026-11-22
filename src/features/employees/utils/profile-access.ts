import type { SessionUser, UserRole } from "@/types/models";

/** "full": every field. "self": your own profile, minus what a manager sets. */
export type ProfileAccess = "full" | "self";

// Managers edit everyone; everyone else edits only their own profile.
export function profileAccess(
  user: SessionUser | null,
  employeeId: number,
): ProfileAccess | null {
  if (!user) return null;
  if (user.role === "Manager") return "full";
  return user.employeeId === employeeId ? "self" : null;
}

// Managers and team leads add people. Team leads add employees only, so
// nobody can hand out more access than they have.
export function canAddEmployees(user: SessionUser | null) {
  return user?.role === "Manager" || user?.role === "Lead";
}

export function canGrantRole(user: SessionUser | null, role: UserRole) {
  return user?.role === "Manager" || role === "Employee";
}
