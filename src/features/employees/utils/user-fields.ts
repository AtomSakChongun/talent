import {
  COMPANY_EMAIL_DOMAIN,
  isCompanyEmail,
  ROLE_BY_ID,
} from "@/config/auth";
import { ApiError } from "@/lib/api-client";
import type { EmployeeInput } from "@/stores/employees-store";
import type { UserFields } from "../api/create-user";
import { getEmploymentTypes } from "../api/get-employment-types";
import { getJobPositions } from "../api/get-job-positions";
import { getLevels } from "../api/get-levels";
import type { EmployeeFormField } from "../types";
import { MAX_EXPERIENCE } from "./limits";

// Server-only helpers shared by the create and update user actions.

export type FieldError = {
  ok: false;
  message: string;
  field?: EmployeeFormField;
};

// App role → backend role_id (the reverse of ROLE_BY_ID).
function roleIdOf(role: EmployeeInput["accessRole"]) {
  const entry = Object.entries(ROLE_BY_ID).find(([, value]) => value === role);
  return entry ? Number(entry[0]) : null;
}

const fail = (field: EmployeeFormField, message: string): FieldError => ({
  ok: false,
  field,
  message,
});

/**
 * Check a profile (every field but the description is required) and turn
 * the names the form holds into the ids the backend stores.
 */
export async function toUserFields(
  input: EmployeeInput,
): Promise<{ ok: true; fields: UserFields } | FieldError> {
  if (!input.firstName.trim())
    return fail("firstName", "Enter their first name.");
  if (!input.lastName.trim()) return fail("lastName", "Enter their last name.");
  const email = input.email.trim().toLowerCase();
  if (!email) return fail("email", "Enter their work email.");
  if (!isCompanyEmail(email))
    return fail("email", `Use a @${COMPANY_EMAIL_DOMAIN} email.`);
  if (!input.role.trim()) return fail("role", "Choose a job position.");
  const roleId = roleIdOf(input.accessRole);
  if (roleId === null) return fail("accessRole", "Choose an access role.");
  if (
    !Number.isInteger(input.experience) ||
    input.experience < 0 ||
    input.experience > MAX_EXPERIENCE
  )
    return fail("experience", `Enter whole years from 0 to ${MAX_EXPERIENCE}.`);
  if (input.accessRole === "Employee" && input.teamLeadId === null)
    return fail("teamLeadId", "Choose a team lead.");

  const [levels, positions, employmentTypes] = await Promise.all([
    getLevels(),
    getJobPositions(),
    input.employment?.trim() ? getEmploymentTypes() : null,
  ]);
  if (levels === null)
    return fail("level", "Can’t load levels. Try again shortly.");
  const levelId = levels.find((level) => level.value === input.level)?.id;
  if (levelId === undefined) return fail("level", "Choose a level.");
  if (positions === null)
    return fail("role", "Can’t load job positions. Try again shortly.");
  const position = input.role.trim().toLowerCase();
  const positionId = positions.find(
    ({ name }) => name.toLowerCase() === position,
  )?.id;
  if (positionId === undefined)
    return fail("role", "Choose a job position from the list.");

  let employmentTypeId: number | null = null;
  const employment = input.employment?.trim().toLowerCase();
  if (employment) {
    if (employmentTypes === null)
      return fail(
        "employment",
        "Can’t load employment types. Try again shortly.",
      );
    const found = employmentTypes.find(
      ({ name }) => name.toLowerCase() === employment,
    );
    if (!found) return fail("employment", "Choose an employment type.");
    employmentTypeId = found.id;
  }

  return {
    ok: true,
    fields: {
      email,
      first_name: input.firstName.trim(),
      last_name: input.lastName.trim(),
      role_id: roleId,
      level_id: levelId,
      job_position_id: positionId,
      description: input.goal.trim(),
      team_leader_id: input.accessRole === "Employee" ? input.teamLeadId : null,
      experience: input.experience,
      employee_code: input.employeeCode?.trim() || null,
      employment_type_id: employmentTypeId,
    },
  };
}

// Which form field a backend error is about, judged from its wording.
const FIELD_HINTS: [RegExp, EmployeeFormField][] = [
  [/employee[_ ]?(code|id)/i, "employeeCode"],
  [/employment/i, "employment"],
  [/email/i, "email"],
  [/password/i, "password"],
  [/first[_ ]?name/i, "firstName"],
  [/last[_ ]?name/i, "lastName"],
  [/team[_ ]?lead/i, "teamLeadId"],
  [/level/i, "level"],
  [/job[_ ]?position/i, "role"],
  [/role/i, "accessRole"],
  [/experience/i, "experience"],
];

/** Explain a failed create or update, next to the field it's about if any. */
export function apiErrorResult(error: unknown, failedTo: string): FieldError {
  if (!(error instanceof ApiError)) {
    return { ok: false, message: "Can’t reach the server. Try again shortly." };
  }
  if (error.status === 401) {
    return { ok: false, message: "Your session expired. Sign in again." };
  }
  // The backend checks roles from the token; a role changed since sign-in
  // only counts after signing in again.
  if (error.status === 403) {
    return {
      ok: false,
      message:
        "You don’t have permission to do this. If your role changed, sign in again.",
    };
  }
  const detail = error.detail ?? "";
  if (error.status === 409) {
    return fail("email", detail || "This email is already registered.");
  }
  const field = FIELD_HINTS.find(([pattern]) => pattern.test(detail))?.[1];
  if (field) return fail(field, detail);
  return {
    ok: false,
    message: detail
      ? `Couldn’t ${failedTo}: ${detail}`
      : `Couldn’t ${failedTo}. Try again.`,
  };
}
