import type { SessionUser, UserRole } from "@/types/models";

export type ProfileAccess = "full" | "self";

export function profileAccess(
  user: SessionUser | null,
  employeeId: number,
): ProfileAccess | null {
  if (!user) return null;
  if (user.role === "Manager") return "full";
  return user.employeeId === employeeId ? "self" : null;
}
export function canAddEmployees(user: SessionUser | null) {
  return user?.role === "Manager" || user?.role === "Lead";
}

export function canGrantRole(user: SessionUser | null, role: UserRole) {
  return user?.role === "Manager" || role === "Employee";
}
