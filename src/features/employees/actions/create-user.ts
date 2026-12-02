"use server";

import { MIN_PASSWORD_LENGTH } from "@/config/auth";
import { getTranslator } from "@/lib/locale";
import { getSession } from "@/lib/session";
import type { EmployeeInput } from "@/stores/employees-store";
import { createUser } from "../api/create-user";
import { canAddEmployees, canGrantRole } from "../utils/profile-access";
import {
  apiErrorResult,
  toUserFields,
  type FieldError,
} from "../utils/user-fields";

export type CreateUserResult = { ok: true; id: number | null } | FieldError;

export async function createUserAction(
  input: EmployeeInput,
  password: string,
): Promise<CreateUserResult> {
  // Checked here too, not just by hiding the page.
  const user = await getSession();
  const t = await getTranslator();
  if (!canAddEmployees(user)) {
    return {
      ok: false,
      message: t("form.err.cantAdd"),
    };
  }
  if (!canGrantRole(user, input.accessRole)) {
    return {
      ok: false,
      field: "accessRole",
      message: t("form.err.leadsOnlyEmployees"),
    };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      field: "password",
      message: t("form.err.passwordShort", { count: MIN_PASSWORD_LENGTH }),
    };
  }
  if (!input.employeeCode?.trim()) {
    return {
      ok: false,
      field: "employeeCode",
      message: t("form.err.code"),
    };
  }
  if (!input.employment?.trim()) {
    return {
      ok: false,
      field: "employment",
      message: t("form.err.employment"),
    };
  }
  const checked = await toUserFields(input, t);
  if (!checked.ok) return checked;

  try {
    const created = await createUser({ ...checked.fields, password });
    // The backend's id, so the new person matches GET /users/ after a reload.
    return {
      ok: true,
      id: typeof created?.id === "number" ? created.id : null,
    };
  } catch (error) {
    return apiErrorResult(error, "action.createProfile", t);
  }
}
