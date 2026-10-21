"use client";

import { useAssignments } from "@/stores/assignments-store";
import type { Employee, Person, Project } from "@/types/models";
import { useShortlist } from "../stores/shortlist-store";
import type { CandidateState } from "../types";
import { getMatch } from "../utils/get-match";

// Everything a lead needs to staff one project: who is shortlisted,
// confirmed or already asked, open seats, and finalize.
export function useProjectStaffing(
  project: Project,
  employees: Employee[],
  lead: Person,
) {
  const shortlistStore = useShortlist();
  const { assignments, finalize, activeProjectsOf } = useAssignments();

  const shortlist = shortlistStore.getShortlist(project.id);
  const confirmedIds = shortlistStore.getConfirmed(project.id);
  const projectAssignments = assignments.filter(
    (item) => item.projectId === project.id,
  );

  // Newest request first, so a re-invite replaces an older decline.
  const sentTo = (employeeId: number) =>
    projectAssignments.find((item) => item.employeeId === employeeId);
  const stateOf = (employeeId: number): CandidateState =>
    sentTo(employeeId)?.status ??
    (confirmedIds.includes(employeeId) ? "Confirmed" : "Shortlisted");
  // Other projects this person is on right now.
  const otherProjectsOf = (employeeId: number) =>
    activeProjectsOf(employeeId).filter((item) => item.id !== project.id);
  const matchOf = (employee: Employee) =>
    getMatch(employee, project, otherProjectsOf(employee.id).length);

  const byIds = (ids: number[]) =>
    employees.filter((employee) => ids.includes(employee.id));
  const withStatus = (status: string) =>
    byIds(
      projectAssignments
        .filter((item) => item.status === status)
        .map((item) => item.employeeId),
    );
  const candidates = byIds(shortlist);
  const confirmed = candidates.filter(
    (employee) => stateOf(employee.id) === "Confirmed",
  );
  const accepted = withStatus("Accepted");
  const pending = withStatus("Pending");
  const completed = withStatus("Completed");
  const openSeats = Math.max(
    0,
    project.teamSize - accepted.length - pending.length - confirmed.length,
  );

  // Sends requests to everyone confirmed and returns their names.
  function finalizeConfirmed() {
    if (!confirmed.length) return [];
    finalize({
      projectId: project.id,
      requestedBy: lead,
      invites: confirmed.map((employee) => {
        const { matched } = matchOf(employee);
        const skills = matched.length ? matched.join(", ") : employee.role;
        return {
          employeeId: employee.id,
          message: `Your ${skills} experience is a strong fit for ${project.name}.`,
        };
      }),
    });
    shortlistStore.clearConfirmed(project.id);
    return confirmed.map((employee) => employee.name);
  }

  return {
    shortlist,
    candidates,
    confirmed,
    accepted,
    pending,
    completed,
    openSeats,
    sentTo,
    stateOf,
    otherProjectsOf,
    matchOf,
    toggleShortlist: (employeeId: number) =>
      shortlistStore.toggle(project.id, employeeId),
    remove: (employeeId: number) =>
      shortlistStore.remove(project.id, employeeId),
    toggleConfirmed: (employeeId: number) =>
      shortlistStore.toggleConfirmed(project.id, employeeId),
    finalizeConfirmed,
  };
}
