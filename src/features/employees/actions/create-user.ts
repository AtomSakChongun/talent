"use server";

import {
  COMPANY_EMAIL_DOMAIN,
  isCompanyEmail,
  MIN_PASSWORD_LENGTH,
  ROLE_BY_ID,
} from "@/config/auth";
import { ApiError } from "@/lib/api-client";
import { getSession } from "@/lib/session";
import type { EmployeeInput } from "@/stores/employees-store";
import { createUser } from "../api/create-user";
import { getLevels } from "../api/get-levels";
import type { EmployeeFormField } from "../types";
import { MAX_EXPERIENCE } from "../utils/limits";

export type CreateUserResult =
  { ok: true } | { ok: false; message: string; field?: EmployeeFormField };

// Which form field a backend error is about, judged from its wording.
const FIELD_HINTS: [RegExp, EmployeeFormField][] = [
  [/email/i, "email"],
  [/password/i, "password"],
  [/first[_ ]?name/i, "firstName"],
  [/last[_ ]?name/i, "lastName"],
  [/team[_ ]?lead/i, "teamLeadId"],
  [/level/i, "level"],
  [/role/i, "accessRole"],
  [/experience/i, "experience"],
];

// App role → backend role_id (the reverse of ROLE_BY_ID).
function roleIdOf(role: EmployeeInput["accessRole"]) {
  const entry = Object.entries(ROLE_BY_ID).find(([, value]) => value === role);
  return entry ? Number(entry[0]) : null;
}

export async function createUserAction(
  input: EmployeeInput,
  password: string,
): Promise<CreateUserResult> {
  // Checked here too, not just by hiding the page: only managers add people.
  const user = await getSession();
  if (user?.role !== "Manager") {
    return { ok: false, message: "Only managers can add employees." };
  }

  // Every field but the description is required.
  if (!input.firstName.trim()) {
    return { ok: false, field: "firstName", message: "Enter their first name." };
  }
  if (!input.lastName.trim()) {
    return { ok: false, field: "lastName", message: "Enter their last name." };
  }
  const email = input.email.trim().toLowerCase();
  if (!email) {
    return { ok: false, field: "email", message: "Enter their work email." };
  }
  if (!isCompanyEmail(email)) {
    return {
      ok: false,
      field: "email",
      message: `Use a @${COMPANY_EMAIL_DOMAIN} email.`,
    };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      field: "password",
      message: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }
  if (!input.role.trim()) {
    return { ok: false, field: "role", message: "Choose a job position." };
  }
  const roleId = roleIdOf(input.accessRole);
  if (roleId === null) {
    return { ok: false, field: "accessRole", message: "Choose an access role." };
  }
  // The form holds the level's name; the backend wants its id.
  const levels = await getLevels();
  if (levels === null) {
    return {
      ok: false,
      field: "level",
      message: "Can’t load levels. Try again shortly.",
    };
  }
  const levelId = levels.find((level) => level.value === input.level)?.id;
  if (levelId === undefined) {
    return { ok: false, field: "level", message: "Choose a level." };
  }
  if (
    !Number.isInteger(input.experience) ||
    input.experience < 0 ||
    input.experience > MAX_EXPERIENCE
  ) {
    return {
      ok: false,
      field: "experience",
      message: `Enter whole years from 0 to ${MAX_EXPERIENCE}.`,
    };
  }
  if (input.accessRole === "Employee" && input.teamLeadId === null) {
    return { ok: false, field: "teamLeadId", message: "Choose a team lead." };
  }

  try {
    await createUser({
      email,
      password,
      first_name: input.firstName.trim(),
      last_name: input.lastName.trim(),
      role_id: roleId,
      level_id: levelId,
      description: input.goal.trim(),
      team_leader_id: input.accessRole === "Employee" ? input.teamLeadId : null,
      experience: input.experience,
    });
    return { ok: true };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      return {
        ok: false,
        message: "Can’t reach the server. Try again shortly.",
      };
    }
    if (error.status === 401) {
      return { ok: false, message: "Your session expired. Sign in again." };
    }
    const detail = error.detail ?? "";
    if (error.status === 409) {
      return {
        ok: false,
        field: "email",
        message: detail || "This email is already registered.",
      };
    }
    // Show the backend's reason next to the field it's about, when we can tell.
    const field = FIELD_HINTS.find(([pattern]) => pattern.test(detail))?.[1];
    if (field) return { ok: false, field, message: detail };
    return {
      ok: false,
      message: detail
        ? `Couldn’t create the profile: ${detail}`
        : "Couldn’t create the profile. Try again.",
    };
  }
}
