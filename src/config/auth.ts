import type { UserRole } from "@/types/models";

export const COMPANY_NAME = "Sirisoft";

// Only work emails on this domain can sign in.
export const COMPANY_EMAIL_DOMAIN = "sirisoft.co.th";

// Shortest temporary password a manager can set for a new employee.
export const MIN_PASSWORD_LENGTH = 8;

export const SESSION_COOKIE = "tm_session";

// The backend's access token (JWT), kept in its own httpOnly cookie so the
// browser never reads it; server code sends it as `Authorization: Bearer`.
export const ACCESS_TOKEN_COOKIE = "tm_access_token";

// Backend `role_id` → app role, matching the `roles` table:
// 1 Employee, 2 Team Leader, 3 Manager.
export const ROLE_BY_ID: Record<number, UserRole> = {
  1: "Employee",
  2: "Lead",
  3: "Manager",
};

// Sessions last one working day.
export const SESSION_TTL_SECONDS = 60 * 60 * 10;

export function isCompanyEmail(email: string) {
  return email.trim().toLowerCase().endsWith(`@${COMPANY_EMAIL_DOMAIN}`);
}
