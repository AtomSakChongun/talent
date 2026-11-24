import type { Assignment, AssignmentStatus } from "@/types/models";

/** Waiting for an answer or already on the project. */
export function isActiveAssignment(status: AssignmentStatus) {
  return status === "Pending" || status === "Accepted";
}

// Someone who declined can be invited again, so one person may have several
// assignments on a project. The open one counts; failing that, the newest.
export function currentAssignment(
  assignments: Assignment[],
  projectId: number,
  employeeId: number,
): Assignment | undefined {
  const own = assignments
    .filter(
      (item) => item.projectId === projectId && item.employeeId === employeeId,
    )
    .sort(
      (a, b) => b.requestedAt.localeCompare(a.requestedAt) || b.id - a.id,
    );
  return own.find((item) => isActiveAssignment(item.status)) ?? own[0];
}
