import type { SessionUser } from "@/types/models";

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
