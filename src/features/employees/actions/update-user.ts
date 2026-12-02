"use server";

import { getSession } from "@/lib/session";
import type { EmployeeInput } from "@/stores/employees-store";
import { getEmployee } from "../api/get-employee";
import { updateUser } from "../api/update-user";
import { profileAccess } from "../utils/profile-access";
import {
  apiErrorResult,
  toUserFields,
  type FieldError,
} from "../utils/user-fields";

export type UpdateUserResult = { ok: true } | FieldError;

export async function updateUserAction(
  id: number,
  input: EmployeeInput,
): Promise<UpdateUserResult> {
  // Checked here too, not just by hiding the page.
  const access = profileAccess(await getSession(), id);
  if (!access) {
    return { ok: false, message: "You can’t edit this profile." };
  }
  const current = await getEmployee(id);
  if (!current) {
    return { ok: false, message: "This person no longer exists." };
  }
  // On their own profile people change only their name, experience and
  // description; the rest stays as their manager set it.
  const profile: EmployeeInput =
    access === "full"
      ? input
      : {
          ...input,
          email: current.email,
          role: current.role,
          level: current.level,
          accessRole: current.accessRole,
          teamLeadId: current.teamLeadId,
          employeeCode: current.employeeCode,
          employment: current.employment,
        };
  const checked = await toUserFields(profile);
  if (!checked.ok) return checked;

  try {
    await updateUser(id, checked.fields);
    return { ok: true };
  } catch (error) {
    return apiErrorResult(error, "save the profile");
  }
}
