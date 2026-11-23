import type { SkillRequest } from "@/types/models";
import { levelOf } from "./get-skill-profiles";

// One row from /skill-requests, as the backend sends it.
export type SkillRequestResponse = {
  id: number;
  skill_matrix_id: number;
  skill_name: string;
  user_id: number;
  user_name: string;
  teamlead_id: number | null;
  from_proficiency_id: number | null;
  from_proficiency: string | null;
  to_proficiency_id: number;
  to_proficiency: string;
  status: string;
  reviewed_by: number | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

const STATUS: Record<string, SkillRequest["status"]> = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
};

export function toSkillRequest(row: SkillRequestResponse): SkillRequest {
  return {
    id: row.id,
    skillMatrixId: row.skill_matrix_id,
    employeeId: row.user_id,
    skill: row.skill_name.trim(),
    from: levelOf(row.from_proficiency),
    to: levelOf(row.to_proficiency),
    status: STATUS[row.status.toLowerCase()] ?? "Pending",
    requestedAt: row.created_at,
    respondedAt: row.reviewed_at ?? undefined,
  };
}
