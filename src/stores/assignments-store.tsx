"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { useProjects } from "@/stores/projects-store";
import type {
  Assignment,
  AssignmentStatus,
  Person,
  Project,
  UserRole,
} from "@/types/models";

export type FinalizeRequest = {
  projectId: number;
  requestedBy: Person;
  invites: { employeeId: number; message: string }[];
};

export type AppNotification = {
  key: string;
  text: string;
  href: string;
  at: string;
  /** Set for assignment updates; opening one selects that project. */
  projectId?: number;
};

export type ProjectHistoryEntry = {
  project: Project;
  joinedAt: string;
  endedAt: string;
};

type AssignmentsStore = {
  assignments: Assignment[];
  currentEmployeeId: number;
  finalize: (request: FinalizeRequest) => void;
  respond: (id: number, status: AssignmentStatus, reason?: string) => void;
  endProject: (projectId: number) => void;
  activeProjectsOf: (employeeId: number) => Project[];
  historyOf: (employeeId: number) => ProjectHistoryEntry[];
  getNotifications: (role: UserRole) => AppNotification[];
  isRead: (key: string) => boolean;
  markRead: (keys: string[]) => void;
};

const AssignmentsContext = createContext<AssignmentsStore | null>(null);

const today = () => new Date().toISOString().slice(0, 10);

// Shared by the project page, the team and employee assignment views, the
// profile history and the topbar bell, so a change on one screen shows up on
// the others without a backend.
export function AssignmentsProvider({
  initialAssignments,
  currentEmployeeId,
  children,
}: {
  initialAssignments: Assignment[];
  currentEmployeeId: number;
  children: ReactNode;
}) {
  const { projects, updateProject } = useProjects();
  const { employees } = useEmployees();
  const [assignments, setAssignments] = useState(initialAssignments);
  const [readKeys, setReadKeys] = useState<string[]>([]);
  // Seeded responses and completions are old news; only notify about
  // assignments that changed after the app loaded.
  const [changedIds, setChangedIds] = useState<number[]>([]);
  const markChanged = (ids: number[]) =>
    setChangedIds((current) => [...new Set([...current, ...ids])]);

  const projectById = (id: number) => projects.find((p) => p.id === id);

  function finalize({ projectId, requestedBy, invites }: FinalizeRequest) {
    const requestedAt = today();
    setAssignments((current) => {
      const nextId = Math.max(0, ...current.map((item) => item.id)) + 1;
      const created = invites.map((invite, index) => ({
        id: nextId + index,
        projectId,
        employeeId: invite.employeeId,
        status: "Pending" as const,
        message: invite.message,
        requestedBy,
        requestedAt,
      }));
      return [...created, ...current];
    });
  }

  function respond(id: number, status: AssignmentStatus, reason?: string) {
    const next = assignments.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            respondedAt:
              status === "Pending" ? undefined : new Date().toISOString(),
            declineReason:
              status === "Declined" ? reason?.trim() || undefined : undefined,
          }
        : item,
    );
    setAssignments(next);
    markChanged([id]);

    // A project is staffed once enough people have accepted.
    const changed = next.find((item) => item.id === id);
    const project = projectById(changed?.projectId ?? -1);
    if (!project || project.status === "Completed") return;
    const accepted = next.filter(
      (item) => item.projectId === project.id && item.status === "Accepted",
    ).length;
    if (accepted >= project.teamSize && project.status !== "Staffed") {
      updateProject(project.id, { status: "Staffed" });
    } else if (accepted < project.teamSize && project.status === "Staffed") {
      updateProject(project.id, { status: "Matching" });
    }
  }

  // Ending is final: members keep the project in their history and any
  // request nobody answered is withdrawn.
  function endProject(projectId: number) {
    const endedAt = today();
    markChanged(
      assignments
        .filter((item) => item.projectId === projectId)
        .map((item) => item.id),
    );
    setAssignments((current) =>
      current.map((item) => {
        if (item.projectId !== projectId) return item;
        if (item.status === "Accepted") {
          return { ...item, status: "Completed", completedAt: endedAt };
        }
        if (item.status === "Pending") return { ...item, status: "Cancelled" };
        return item;
      }),
    );
    updateProject(projectId, { status: "Completed", endedAt });
  }

  function activeProjectsOf(employeeId: number) {
    return assignments.flatMap((item) => {
      if (item.employeeId !== employeeId || item.status !== "Accepted") {
        return [];
      }
      const project = projectById(item.projectId);
      return project && project.status !== "Completed" ? [project] : [];
    });
  }

  function historyOf(employeeId: number) {
    return assignments
      .flatMap((item): ProjectHistoryEntry[] => {
        if (item.employeeId !== employeeId || item.status !== "Completed") {
          return [];
        }
        const project = projectById(item.projectId);
        return project
          ? [
              {
                project,
                joinedAt: (item.respondedAt ?? item.requestedAt).slice(0, 10),
                endedAt: item.completedAt ?? project.endedAt ?? "",
              },
            ]
          : [];
      })
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt));
  }

  function getNotifications(role: UserRole): AppNotification[] {
    return assignments
      .flatMap((item): AppNotification[] => {
        const project = projectById(item.projectId);
        const employee = employees.find((e) => e.id === item.employeeId);
        if (!project || !employee) return [];
        const base = {
          key: `${role}:${item.id}:${item.status}`,
          projectId: project.id,
        };
        const changed = changedIds.includes(item.id);
        const respondedNow =
          changed && (item.status === "Accepted" || item.status === "Declined");
        const completedNow = changed && item.status === "Completed";
        const response =
          item.status === "Accepted"
            ? "accepted"
            : `declined${item.declineReason ? ` (“${item.declineReason}”)` : ""}`;

        if (role === "Employee") {
          if (item.employeeId !== currentEmployeeId) return [];
          if (item.status === "Pending") {
            return [
              {
                ...base,
                text: `${item.requestedBy.name} invited you to join ${project.name}`,
                href: paths.myAssignments,
                at: item.requestedAt,
              },
            ];
          }
          if (completedNow) {
            return [
              {
                ...base,
                text: `${project.name} has ended and was added to your history`,
                href: paths.myProfile,
                at: item.completedAt ?? "",
              },
            ];
          }
          return [];
        }
        if (role === "Lead") {
          if (!respondedNow) return [];
          return [
            {
              ...base,
              text: `${employee.name} ${response} ${project.name}`,
              href: paths.project(project.id),
              at: item.respondedAt ?? item.requestedAt,
            },
          ];
        }
        if (item.status === "Pending" || respondedNow) {
          return [
            {
              ...base,
              text: respondedNow
                ? `${employee.name} ${response} ${project.name}`
                : `${employee.name} was invited to ${project.name}`,
              href: paths.employee(employee.id),
              at: item.respondedAt ?? item.requestedAt,
            },
          ];
        }
        return [];
      })
      .sort((a, b) => b.at.localeCompare(a.at));
  }

  const isRead = (key: string) => readKeys.includes(key);
  const markRead = (keys: string[]) =>
    setReadKeys((current) => [...new Set([...current, ...keys])]);

  return (
    <AssignmentsContext.Provider
      value={{
        assignments,
        currentEmployeeId,
        finalize,
        respond,
        endProject,
        activeProjectsOf,
        historyOf,
        getNotifications,
        isRead,
        markRead,
      }}
    >
      {children}
    </AssignmentsContext.Provider>
  );
}

export function useAssignments() {
  const store = useContext(AssignmentsContext);
  if (!store) {
    throw new Error("useAssignments must be used within AssignmentsProvider");
  }
  return store;
}
