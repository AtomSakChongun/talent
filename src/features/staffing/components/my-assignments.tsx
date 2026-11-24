"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Toast } from "@/components/ui/toast";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { useAssignments } from "@/stores/assignments-store";
import { useProjects } from "@/stores/projects-store";
import type { Assignment, Employee } from "@/types/models";
import { currentAssignment } from "@/utils/current-assignment";
import type { Invitation } from "../types";
import { CurrentProjectCard } from "./current-project-card";
import { InvitationCard } from "./invitation-card";

export function MyAssignments({
  employee,
  loaded,
}: {
  employee: Employee;
  /** Their own assignments, as of opening this page. */
  loaded: Assignment[];
}) {
  const { employees } = useEmployees();
  const { assignments: stored, respond, activeProjectsOf, historyOf } =
    useAssignments();
  const { projects } = useProjects();
  // The store has the latest answers; the page may know newer invitations.
  const assignments = [
    ...loaded.filter((item) => !stored.some(({ id }) => id === item.id)),
    ...stored,
  ];
  // Answered cards stay on screen during this visit so "Change response"
  // is still reachable; after that they live under current projects.
  const [answered, setAnswered] = useState<number[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const dismissProblem = useCallback(() => setProblem(null), [setProblem]);
  const currentProjects = activeProjectsOf(employee.id);
  const history = historyOf(employee.id);

  const invitations = assignments.flatMap((assignment): Invitation[] => {
    if (assignment.employeeId !== employee.id) return [];
    // After a decline and a new invitation, only the new one is answered.
    const current = currentAssignment(
      assignments,
      assignment.projectId,
      employee.id,
    );
    if (current?.id !== assignment.id) return [];
    // Declined invitations stay listed so the answer can still be changed.
    const visible =
      assignment.status === "Pending" ||
      assignment.status === "Declined" ||
      answered.includes(assignment.id);
    const project = projects.find((item) => item.id === assignment.projectId);
    return visible && project && project.status !== "Completed"
      ? [{ assignment, project }]
      : [];
  });
  const pendingCount = invitations.filter(
    (invite) => invite.assignment.status === "Pending",
  ).length;

  return (
    <>
      <PageHeader
        title="My assignments"
        description="The projects you’re on now, and invitations waiting for your answer."
      />
      <div className="assignment-summary-grid">
        <div className="card assignment-summary-card">
          <span className="metric-symbol green">
            <Icon name="briefcase" />
          </span>
          <div>
            <small>Current projects</small>
            <strong>{currentProjects.length}</strong>
            <p>
              {currentProjects.length ? "In progress" : "Free for new work"}
            </p>
          </div>
        </div>
        <div className="card assignment-summary-card">
          <span className="metric-symbol amber">
            <Icon name="clock" />
          </span>
          <div>
            <small>Awaiting response</small>
            <strong>{pendingCount}</strong>
            <p>{pendingCount ? "Action required" : "Nothing to answer"}</p>
          </div>
        </div>
        <div className="card assignment-summary-card">
          <span className="metric-symbol blue">
            <Icon name="check" />
          </span>
          <div>
            <small>Completed projects</small>
            <strong>{history.length}</strong>
            <p>
              <Link
                href={
                  employee.accessRole === "Employee"
                    ? paths.myProfile
                    : paths.employee(employee.id)
                }
              >
                See history
              </Link>
            </p>
          </div>
        </div>
      </div>

      <section className="current-projects" aria-labelledby="current-heading">
        <div className="my-assignment-heading">
          <div>
            <h2 id="current-heading">Current projects</h2>
            <p>Projects you’ve joined that haven’t ended yet.</p>
          </div>
        </div>
        {currentProjects.length ? (
          <div className="current-project-grid">
            {currentProjects.map((project) => {
              const mine = assignments.find(
                (item) =>
                  item.projectId === project.id &&
                  item.employeeId === employee.id &&
                  item.status === "Accepted",
              );
              const teammateIds = assignments
                .filter(
                  (item) =>
                    item.projectId === project.id &&
                    item.status === "Accepted" &&
                    item.employeeId !== employee.id,
                )
                .map((item) => item.employeeId);
              return (
                <CurrentProjectCard
                  key={project.id}
                  project={project}
                  joinedAt={mine?.respondedAt ?? mine?.requestedAt ?? ""}
                  teammates={employees.filter((person) =>
                    teammateIds.includes(person.id),
                  )}
                />
              );
            })}
          </div>
        ) : (
          <p className="section-empty">
            You’re not on a project right now. Accepted invitations show up
            here.
          </p>
        )}
      </section>

      <div className="my-assignment-heading">
        <div>
          <h2>Project invitations</h2>
          <p>
            {pendingCount > 0
              ? "These team leads are waiting for your response."
              : "You’re all caught up. New requests from team leads appear here."}
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="pending-badge">{pendingCount} pending</span>
        )}
      </div>

      <div className="invitation-list">
        {invitations.length ? (
          invitations.map((invite) => (
            <InvitationCard
              key={invite.assignment.id}
              invite={invite}
              currentProjects={currentProjects}
              onRespond={async (answer, reason) => {
                const result = await respond(
                  invite.assignment.id,
                  answer,
                  reason,
                ).catch(() => null);
                if (result?.ok) {
                  setProblem(null);
                  setAnswered((ids) => [
                    ...new Set([...ids, invite.assignment.id]),
                  ]);
                  return true;
                }
                setProblem(
                  result?.message ??
                    "Can’t reach the server. Try again shortly.",
                );
                return false;
              }}
            />
          ))
        ) : (
          <div className="card empty-state">
            <div className="empty-icon">
              <Icon name="briefcase" />
            </div>
            <h2>No open invitations</h2>
            <p>When a team lead invites you to a project, it shows up here.</p>
          </div>
        )}
      </div>
      <Toast message={problem} tone="error" onDismiss={dismissProblem} />
    </>
  );
}
