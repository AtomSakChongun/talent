"use server";

import { redirect } from "next/navigation";
import { COMPANY_EMAIL_DOMAIN, isCompanyEmail } from "@/config/auth";
import { homeFor } from "@/config/paths";
import { getTranslator } from "@/lib/locale";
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

  const t = await getTranslator();
  const errors: LoginState["errors"] = {};
  if (!email) errors.email = t("login.enterEmail");
  else if (!isCompanyEmail(email)) {
    errors.email = t("login.useWorkEmail", { domain: COMPANY_EMAIL_DOMAIN });
  }
  if (!password) errors.password = t("login.enterPassword");
  if (errors.email || errors.password) return { email, errors };

  let result: Awaited<ReturnType<typeof authenticate>>;
  try {
    result = await authenticate(email, password);
  } catch {
    return {
      email,
      errors: { form: t("login.unreachable") },
    };
  }
  if (!result) {
    return { email, errors: { form: t("login.incorrect") } };
  }

  await createSession(result.user, result);
  redirect(safeNext(formData.get("next")) ?? homeFor(result.user.role));
}
