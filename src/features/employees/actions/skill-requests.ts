"use server";

import { ApiError } from "@/lib/api-client";
import type { MessageKey } from "@/lib/i18n";
import { getTranslator } from "@/lib/locale";
import type { SkillLevel, SkillRequest } from "@/types/models";
import { createSkillRequest } from "../api/create-skill-request";
import { deleteSkillRequest } from "../api/delete-skill-request";
import { getProficiencies } from "../api/get-proficiencies";
import { reviewSkillRequest } from "../api/review-skill-request";
import { toSkillRequest } from "../api/skill-request-response";

// Who may do what is checked by the backend from the token (owner asks,
// lead of that team or a manager answers, requester cancels); these only
// translate its answers into messages people can act on.

export type SkillRequestResult =
  { ok: true; request: SkillRequest } | { ok: false; message: string };

async function errorMessage(error: unknown, failedTo: MessageKey) {
  const t = await getTranslator();
  if (!(error instanceof ApiError)) return t("err.offline");
  switch (error.status) {
    case 401:
      return t("err.expired");
    case 403:
      return t("err.forbidden");
    case 404:
      return t("requests.err.gone");
    case 409:
      return error.detail || t("requests.err.conflict");
    default:
      return error.detail
        ? t("err.failedDetail", { action: t(failedTo), detail: error.detail })
        : t("err.failed", { action: t(failedTo) });
  }
}

export async function requestRaiseAction(
  skillMatrixId: number,
  to: SkillLevel,
): Promise<SkillRequestResult> {
  const proficiencies = await getProficiencies();
  const proficiencyId = proficiencies?.find((item) => item.value === to)?.id;
  if (proficiencyId === undefined) {
    const t = await getTranslator();
    return { ok: false, message: t("requests.err.level", { level: to }) };
  }
  try {
    const row = await createSkillRequest({
      skill_matrix_id: skillMatrixId,
      to_proficiency_id: proficiencyId,
    });
    return { ok: true, request: toSkillRequest(row) };
  } catch (error) {
    return {
      ok: false,
      message: await errorMessage(error, "action.sendRequest"),
    };
  }
}

export async function reviewSkillRequestAction(
  id: number,
  approve: boolean,
): Promise<SkillRequestResult> {
  try {
    const row = await reviewSkillRequest(id, approve ? "approved" : "declined");
    return { ok: true, request: toSkillRequest(row) };
  } catch (error) {
    return {
      ok: false,
      message: await errorMessage(
        error,
        approve ? "action.approveRequest" : "action.declineRequest",
      ),
    };
  }
}

export async function cancelSkillRequestAction(
  id: number,
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await deleteSkillRequest(id);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: await errorMessage(error, "action.cancelRequest"),
    };
  }
}
