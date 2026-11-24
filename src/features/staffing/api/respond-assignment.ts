import { apiFetch } from "@/lib/api-client";
import type { Assignment, AssignmentAnswer } from "@/types/models";
import {
  toAnswerBody,
  toAssignment,
  type AssignmentResponse,
} from "./assignment-response";

// PUT /assignments/{id} — only the invited person may answer.
export async function respondAssignment(
  id: number,
  answer: AssignmentAnswer,
  reason?: string,
): Promise<Assignment> {
  return toAssignment(
    await apiFetch<AssignmentResponse>(`/assignments/${id}`, {
      method: "PUT",
      body: toAnswerBody(answer, reason),
    }),
  );
}
