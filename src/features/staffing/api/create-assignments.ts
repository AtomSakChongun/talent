import { apiFetch } from "@/lib/api-client";
import type { Assignment, InviteInput } from "@/types/models";
import {
  toAssignment,
  toInviteBody,
  type AssignmentResponse,
} from "./assignment-response";

// POST /projects/{id}/assignments — all or nothing: one bad invite means
// nobody is invited.
export async function createAssignments(
  projectId: number,
  invites: InviteInput[],
): Promise<Assignment[]> {
  const rows = await apiFetch<AssignmentResponse[]>(
    `/projects/${projectId}/assignments`,
    { method: "POST", body: toInviteBody(invites) },
  );
  return rows.map(toAssignment);
}
