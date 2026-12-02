import {
  COMPANY_EMAIL_DOMAIN,
  isCompanyEmail,
  ROLE_BY_ID,
} from "@/config/auth";
import { ApiError } from "@/lib/api-client";
import type { MessageKey, Translate } from "@/lib/i18n";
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
  t: Translate,
): Promise<{ ok: true; fields: UserFields } | FieldError> {
  if (!input.firstName.trim())
    return fail("firstName", t("form.err.firstName"));
  if (!input.lastName.trim()) return fail("lastName", t("form.err.lastName"));
  const email = input.email.trim().toLowerCase();
  if (!email) return fail("email", t("form.err.email"));
  if (!isCompanyEmail(email))
    return fail(
      "email",
      t("form.err.emailDomain", { domain: COMPANY_EMAIL_DOMAIN }),
    );
  if (!input.role.trim()) return fail("role", t("form.err.role"));
  const roleId = roleIdOf(input.accessRole);
  if (roleId === null) return fail("accessRole", t("form.err.accessRole"));
  if (
    !Number.isInteger(input.experience) ||
    input.experience < 0 ||
    input.experience > MAX_EXPERIENCE
  )
    return fail(
      "experience",
      t("form.err.experience", { max: MAX_EXPERIENCE }),
    );
  if (input.accessRole === "Employee" && input.teamLeadId === null)
    return fail("teamLeadId", t("form.err.lead"));

  const [levels, positions, employmentTypes] = await Promise.all([
    getLevels(),
    getJobPositions(),
    input.employment?.trim() ? getEmploymentTypes() : null,
  ]);
  if (levels === null) return fail("level", t("form.err.loadLevels"));
  const levelId = levels.find((level) => level.value === input.level)?.id;
  if (levelId === undefined) return fail("level", t("form.err.level"));
  if (positions === null) return fail("role", t("form.err.loadPositions"));
  const position = input.role.trim().toLowerCase();
  const positionId = positions.find(
    ({ name }) => name.toLowerCase() === position,
  )?.id;
  if (positionId === undefined) return fail("role", t("form.err.positionList"));

  let employmentTypeId: number | null = null;
  const employment = input.employment?.trim().toLowerCase();
  if (employment) {
    if (employmentTypes === null)
      return fail("employment", t("form.err.loadEmployment"));
    const found = employmentTypes.find(
      ({ name }) => name.toLowerCase() === employment,
    );
    if (!found) return fail("employment", t("form.err.employment"));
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
export function apiErrorResult(
  error: unknown,
  failedTo: MessageKey,
  t: Translate,
): FieldError {
  if (!(error instanceof ApiError)) {
    return { ok: false, message: t("err.offline") };
  }
  if (error.status === 401) {
    return { ok: false, message: t("err.expired") };
  }
  // The backend checks roles from the token; a role changed since sign-in
  // only counts after signing in again.
  if (error.status === 403) {
    return { ok: false, message: t("err.forbidden") };
  }
  const detail = error.detail ?? "";
  if (error.status === 409) {
    return fail("email", detail || t("form.err.emailRegistered"));
  }
  const field = FIELD_HINTS.find(([pattern]) => pattern.test(detail))?.[1];
  if (field) return fail(field, detail);
  return {
    ok: false,
    message: detail
      ? t("err.failedDetail", { action: t(failedTo), detail })
      : t("err.failed", { action: t(failedTo) }),
  };
}
