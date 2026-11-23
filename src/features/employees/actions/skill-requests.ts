"use server";

import { ApiError } from "@/lib/api-client";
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

function errorMessage(error: unknown, failedTo: string) {
  if (!(error instanceof ApiError)) {
    return "Can’t reach the server. Try again shortly.";
  }
  switch (error.status) {
    case 401:
      return "Your session expired. Sign in again.";
    case 403:
      return "You don’t have permission to do this. If your role changed, sign in again.";
    case 404:
      return "This request no longer exists. Reload the page to see the latest.";
    case 409:
      return (
        error.detail ||
        "This request was already answered, or one is already waiting."
      );
    default:
      return error.detail
        ? `Couldn’t ${failedTo}: ${error.detail}`
        : `Couldn’t ${failedTo}. Try again.`;
  }
}

export async function requestRaiseAction(
  skillMatrixId: number,
  to: SkillLevel,
): Promise<SkillRequestResult> {
  const proficiencies = await getProficiencies();
  const proficiencyId = proficiencies?.find((item) => item.value === to)?.id;
  if (proficiencyId === undefined) {
    return {
      ok: false,
      message: `Can’t request ${to}: the server doesn’t list that level.`,
    };
  }
  try {
    const row = await createSkillRequest({
      skill_matrix_id: skillMatrixId,
      to_proficiency_id: proficiencyId,
    });
    return { ok: true, request: toSkillRequest(row) };
  } catch (error) {
    return { ok: false, message: errorMessage(error, "send the request") };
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
      message: errorMessage(
        error,
        approve ? "approve the request" : "decline the request",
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
    return { ok: false, message: errorMessage(error, "cancel the request") };
  }
}
