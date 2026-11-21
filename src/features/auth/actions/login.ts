"use server";

import { redirect } from "next/navigation";
import { COMPANY_EMAIL_DOMAIN, isCompanyEmail } from "@/config/auth";
import { homeFor } from "@/config/paths";
import { createSession } from "@/lib/session";
import { authenticate } from "../api/authenticate";
import type { LoginState } from "../types";

// Only relative in-app paths are followed after sign-in, so ?next= can't
// send people to another site.
function safeNext(next: FormDataEntryValue | null) {
  return typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//")
    ? next
    : null;
}

export async function login(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const errors: LoginState["errors"] = {};
  if (!email) errors.email = "Enter your work email.";
  else if (!isCompanyEmail(email)) {
    errors.email = `Use your @${COMPANY_EMAIL_DOMAIN} work email.`;
  }
  if (!password) errors.password = "Enter your password.";
  if (errors.email || errors.password) return { email, errors };

  let result: Awaited<ReturnType<typeof authenticate>>;
  try {
    result = await authenticate(email, password);
  } catch {
    return {
      email,
      errors: { form: "Can’t reach the sign-in service. Try again shortly." },
    };
  }
  if (!result) {
    return { email, errors: { form: "Email or password is incorrect." } };
  }

  await createSession(result.user, result);
  redirect(safeNext(formData.get("next")) ?? homeFor(result.user.role));
}
