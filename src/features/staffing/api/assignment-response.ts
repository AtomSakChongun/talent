import type {
  Assignment,
  AssignmentAnswer,
  AssignmentStatus,
  InviteInput,
} from "@/types/models";
import { avatarColorFor } from "@/utils/avatar-color";
import { fullName, initialsOf } from "@/utils/person-name";

// The one place assignment fields are translated to and from the backend.

type Status = "pending" | "accepted" | "declined" | "completed" | "cancelled";

export type AssignmentResponse = {
  id: number;
  project_id: number;
  user_id: number;
  status: Status;
  message: string;
  match_score: number | null;
  requested_by: { id: number; first_name: string; last_name: string };
  requested_at: string;
  responded_at: string | null;
  decline_reason: string | null;
  completed_at: string | null;
};

const STATUS: Record<Status, AssignmentStatus> = {
  pending: "Pending",
  accepted: "Accepted",
  declined: "Declined",
  completed: "Completed",
  cancelled: "Cancelled",
};

const MAX_MATCH_SCORE = 98;

export function toAssignment(row: AssignmentResponse): Assignment {
  const { id, first_name, last_name } = row.requested_by;
  return {
    id: row.id,
    projectId: row.project_id,
    employeeId: row.user_id,
    status: STATUS[row.status],
    message: row.message,
    matchScore: row.match_score,
    requestedBy: {
      name: fullName(first_name, last_name),
      initials: initialsOf(first_name, last_name),
      color: avatarColorFor(id),
    },
    requestedAt: row.requested_at,
    respondedAt: row.responded_at ?? undefined,
    declineReason: row.decline_reason ?? undefined,
    completedAt: row.completed_at ?? undefined,
  };
}

export function toInviteBody(invites: InviteInput[]) {
  return {
    invites: invites.map((invite) => ({
      user_id: invite.employeeId,
      message: invite.message,
      match_score: Math.min(
        MAX_MATCH_SCORE,
        Math.max(0, Math.round(invite.matchScore)),
      ),
    })),
  };
}

export function toAnswerBody(answer: AssignmentAnswer, reason?: string) {
  return {
    status: answer.toLowerCase() as Lowercase<AssignmentAnswer>,
    decline_reason: (answer === "Declined" && reason?.trim()) || null,
  };
}
