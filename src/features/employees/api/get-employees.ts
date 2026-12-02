import { cache } from "react";
import { apiFetch } from "@/lib/api-client";
import {
  EMPLOYEE_LEVELS,
  type Employee,
  type EmployeeLevel,
  type UserRole,
} from "@/types/models";
import { avatarColorFor } from "@/utils/avatar-color";
import { fullName, initialsOf } from "@/utils/person-name";

// GET /users/
type UserResponse = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  /** Access role name, e.g. "Employee", "Team Leader", "Manager". */
  role: string;
  description: string | null;
  level: string | null;
  job_position: string | null;
  /** Has no id, so it's matched to a user by email. */
  team_leader: {
    email: string;
    first_name: string;
    last_name: string;
    role: string;
  } | null;
  experience: number | null;
  employee_code?: string | null;
  employment_type?: string | null;
  created_at: string;
  updated_at: string;
};

function accessRoleOf(name: string): UserRole {
  if (/manager/i.test(name)) return "Manager";
  if (/lead/i.test(name)) return "Lead";
  return "Employee";
}

const letters = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

// "Mid", "Mid-level" and "mid level" all mean Mid-level.
function levelOf(name: string | null): EmployeeLevel {
  const key = letters(name ?? "");
  return (
    (key &&
      EMPLOYEE_LEVELS.find((level) => {
        const known = letters(level);
        return known.startsWith(key) || key.startsWith(known);
      })) ||
    "Junior"
  );
}

// Cached per request: the layout and page metadata both ask for everyone.
export const getEmployees = cache(async (): Promise<Employee[]> => {
  let users: UserResponse[];
  try {
    users = await apiFetch<UserResponse[]>("/users/");
  } catch (error) {
    console.error("GET /users/ failed", error);
    return [];
  }
  const idByEmail = new Map(
    users.map((user) => [user.email.trim().toLowerCase(), user.id]),
  );

  return users.map((user) => {
    const accessRole = accessRoleOf(user.role);
    const leadEmail = user.team_leader?.email.trim().toLowerCase();
    return {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      name: fullName(user.first_name, user.last_name),
      initials: initialsOf(user.first_name, user.last_name),
      email: user.email,
      role: user.job_position?.trim() ?? "",
      level: levelOf(user.level),
      experience: user.experience ?? 0,
      employeeCode: user.employee_code?.trim() ?? "",
      employment: user.employment_type?.trim() ?? "",
      skills: [],
      goal: user.description ?? "",
      color: avatarColorFor(user.id),
      accessRole,
      teamLeadId:
        accessRole === "Lead"
          ? user.id
          : accessRole === "Manager"
            ? null
            : leadEmail
              ? (idByEmail.get(leadEmail) ?? null)
              : null,
    };
  });
});
