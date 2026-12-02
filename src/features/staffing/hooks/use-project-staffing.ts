"use client";

import { useState } from "react";
import { useAssignments } from "@/stores/assignments-store";
import { useLocale } from "@/stores/locale-store";
import type { Employee, Project } from "@/types/models";
import {
  currentAssignment,
  isActiveAssignment,
} from "@/utils/current-assignment";
import { isStaffable } from "@/utils/staffable";
import { useShortlist } from "../stores/shortlist-store";
import type { CandidateState } from "../types";
import { getMatch } from "../utils/get-match";
import { inviteFailureText } from "../utils/invite-failure";

// Everything a lead needs to staff one project: who is shortlisted,
// confirmed or already asked, open seats, and finalize.
export function useProjectStaffing(project: Project, employees: Employee[]) {
  const { t } = useLocale();
  const [sending, setSending] = useState(false);
  const shortlistStore = useShortlist();
  const { assignments, finalize, activeProjectsOf } = useAssignments();

  const shortlist = shortlistStore.getShortlist(project.id);
  const confirmedIds = shortlistStore.getConfirmed(project.id);
  const projectAssignments = assignments.filter(
    (item) => item.projectId === project.id,
  );

  const sentTo = (employeeId: number) =>
    currentAssignment(assignments, project.id, employeeId);
  // Someone who declined can be shortlisted again for a new request.
  const stateOf = (employeeId: number): CandidateState => {
    const sent = sentTo(employeeId)?.status;
    const reinvited =
      shortlist.includes(employeeId) &&
      (sent === "Declined" || sent === "Cancelled");
    if (sent && !reinvited) return sent;
    return confirmedIds.includes(employeeId) ? "Confirmed" : "Shortlisted";
  };
  const canInvite = (employee: Employee) => {
    const sent = sentTo(employee.id);
    return isStaffable(employee) && !(sent && isActiveAssignment(sent.status));
  };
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
  // People on the shortlist, plus everyone already asked.
  const candidates = byIds([
    ...shortlist,
    ...projectAssignments.map((item) => item.employeeId),
  ]);
  const confirmed = candidates.filter(
    (employee) => stateOf(employee.id) === "Confirmed" && canInvite(employee),
  );
  const accepted = withStatus("Accepted");
  const pending = withStatus("Pending");
  const completed = withStatus("Completed");
  const openSeats = Math.max(
    0,
    project.teamSize - accepted.length - pending.length - confirmed.length,
  );

  // Sends one request for everyone confirmed. The shortlist is only cleared
  // once the backend has accepted all of them.
  async function finalizeConfirmed(): Promise<
    { ok: true; names: string[] } | { ok: false; message: string } | null
  > {
    if (!confirmed.length || sending) return null;
    const people = confirmed.map(({ id, name }) => ({ id, name }));
    setSending(true);
    try {
      const result = await finalize(
        project.id,
        confirmed.map((employee) => {
          const { matched, score } = matchOf(employee);
          const skills = matched.length ? matched.join(", ") : employee.role;
          return {
            employeeId: employee.id,
            message: t("staffing.inviteMessage", {
              skills,
              project: project.name,
            }),
            matchScore: score,
          };
        }),
      );
      if (!result.ok) {
        return { ok: false, message: inviteFailureText(result, people, t) };
      }
      shortlistStore.clearSent(
        project.id,
        people.map((person) => person.id),
      );
      return { ok: true, names: people.map((person) => person.name) };
    } catch {
      return {
        ok: false,
        message: t("err.offline"),
      };
    } finally {
      setSending(false);
    }
  }

  return {
    shortlist,
    candidates,
    sending,
    canInvite,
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
