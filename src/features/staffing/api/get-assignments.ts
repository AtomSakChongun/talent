import { apiFetch, toQuery } from "@/lib/api-client";
import type { Assignment } from "@/types/models";
import { toAssignment, type AssignmentResponse } from "./assignment-response";

export type AssignmentFilters = {
  projectId?: number;
  userId?: number;
  status?: AssignmentResponse["status"];
};

/**
 * GET /assignments, newest first: an employee's own, or everyone's for leads
 * and managers. Null when it couldn't be loaded.
 */
export async function getAssignments({
  projectId,
  userId,
  status,
}: AssignmentFilters = {}): Promise<Assignment[] | null> {
  try {
    const rows = await apiFetch<AssignmentResponse[]>(
      `/assignments${toQuery({ project_id: projectId, user_id: userId, status })}`,
    );
    return rows.map(toAssignment);
  } catch (error) {
    console.error("GET /assignments failed", error);
    return null;
  }
}
