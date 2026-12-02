"use server";

import type { ActionResult } from "@/types/action-result";
import type { Assignment, AssignmentAnswer, InviteInput } from "@/types/models";
import { runAction } from "@/utils/run-action";
import { createAssignments } from "../api/create-assignments";
import { respondAssignment } from "../api/respond-assignment";

// The backend checks who may do what from the token.

export async function inviteAction(
  projectId: number,
  invites: InviteInput[],
): Promise<ActionResult<Assignment[]>> {
  return runAction(
    () => createAssignments(projectId, invites),
    "action.sendRequests",
  );
}

export async function respondAction(
  id: number,
  answer: AssignmentAnswer,
  reason?: string,
): Promise<ActionResult<Assignment>> {
  return runAction(
    () => respondAssignment(id, answer, reason),
    "action.saveAnswer",
  );
}
