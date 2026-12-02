"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { useLocale } from "@/stores/locale-store";
import { useProjects } from "@/stores/projects-store";
import type { ActionResult } from "@/types/action-result";
import type {
  Assignment,
  AssignmentAnswer,
  InviteInput,
  Project,
  UserRole,
} from "@/types/models";
import { isStale } from "@/utils/action-failure";

/**
 * Server calls, passed in by the app so this shared store doesn't import a
 * feature.
 */
export type AssignmentActions = {
  invite: (
    projectId: number,
    invites: InviteInput[],
  ) => Promise<ActionResult<Assignment[]>>;
  respond: (
    id: number,
    answer: AssignmentAnswer,
    reason?: string,
  ) => Promise<ActionResult<Assignment>>;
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
  /** The latest load from the server failed. */
  loadFailed: boolean;
  finalize: AssignmentActions["invite"];
  respond: AssignmentActions["respond"];
  activeProjectsOf: (employeeId: number) => Project[];
  historyOf: (employeeId: number) => ProjectHistoryEntry[];
  getNotifications: (role: UserRole) => AppNotification[];
  isRead: (key: string) => boolean;
  markRead: (keys: string[]) => void;
};

const AssignmentsContext = createContext<AssignmentsStore | null>(null);

// Answers older than this are history, not news, so the bell skips them.
const NEWS_DAYS = 14;

// Assignments live on the backend. The project page, the team and employee
// assignment views, the profile history and the bell all read this copy.
// Nothing changes here until the backend has answered.
export function AssignmentsProvider({
  initialAssignments,
  currentEmployeeId,
  actions,
  children,
}: {
  /** Null when they couldn't be loaded. */
  initialAssignments: Assignment[] | null;
  currentEmployeeId: number;
  actions: AssignmentActions;
  children: ReactNode;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const { projects } = useProjects();
  const { employees } = useEmployees();
  const [assignments, setAssignments] = useState(initialAssignments ?? []);
  const [readKeys, setReadKeys] = useState<string[]>([]);
  // A refresh brings the server's latest list; a failed one keeps ours.
  const [fromServer, setFromServer] = useState(initialAssignments);
  if (initialAssignments !== fromServer) {
    setFromServer(initialAssignments);
    if (initialAssignments) setAssignments(initialAssignments);
  }

  const projectById = (id: number) => projects.find((p) => p.id === id);

  // Reload after a change: it moves the project's counts and may move its
  // status. Also reload when someone else got there first.
  function settle<T>(result: ActionResult<T>, apply: (value: T) => void) {
    if (result.ok) apply(result.value);
    if (result.ok || isStale(result)) router.refresh();
    return result;
  }

  async function finalize(projectId: number, invites: InviteInput[]) {
    return settle(await actions.invite(projectId, invites), (created) =>
      setAssignments((current) => [...created, ...current]),
    );
  }

  async function respond(
    id: number,
    answer: AssignmentAnswer,
    reason?: string,
  ) {
    return settle(await actions.respond(id, answer, reason), (saved) =>
      setAssignments((current) =>
        current.map((item) => (item.id === saved.id ? saved : item)),
      ),
    );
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
                joinedAt: item.respondedAt ?? item.requestedAt,
                endedAt: project.endedAt ?? item.completedAt ?? "",
              },
            ]
          : [];
      })
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt));
  }

  function getNotifications(role: UserRole): AppNotification[] {
    const since = Date.now() - NEWS_DAYS * 24 * 60 * 60 * 1000;
    const isNews = (at?: string) =>
      at !== undefined && new Date(at).getTime() >= since;
    return assignments
      .flatMap((item): AppNotification[] => {
        const project = projectById(item.projectId);
        const employee = employees.find((e) => e.id === item.employeeId);
        if (!project || !employee) return [];
        const base = {
          key: `${role}:${item.id}:${item.status}`,
          projectId: project.id,
        };
        const respondedNow =
          isNews(item.respondedAt) &&
          (item.status === "Accepted" || item.status === "Declined");
        const completedNow =
          item.status === "Completed" && isNews(item.completedAt);
        const names = { name: employee.name, project: project.name };
        const response =
          item.status === "Accepted"
            ? t("notif.accepted", names)
            : item.declineReason
              ? t("notif.declinedReason", {
                  ...names,
                  reason: item.declineReason,
                })
              : t("notif.declined", names);

        // Invitations to the viewer; a lead can be invited too.
        const mine = item.employeeId === currentEmployeeId;
        if (role === "Employee" || (role === "Lead" && mine)) {
          if (!mine) return [];
          if (item.status === "Pending") {
            return [
              {
                ...base,
                text: t("notif.invitedYou", {
                  lead: item.requestedBy.name,
                  project: project.name,
                }),
                href: paths.myAssignments,
                at: item.requestedAt,
              },
            ];
          }
          if (completedNow) {
            return [
              {
                ...base,
                text: t("notif.ended", { project: project.name }),
                href:
                  role === "Lead"
                    ? paths.employee(employee.id)
                    : paths.myProfile,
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
              text: response,
              href: paths.project(project.id),
              at: item.respondedAt ?? item.requestedAt,
            },
          ];
        }
        if (item.status === "Pending" || respondedNow) {
          return [
            {
              ...base,
              text: respondedNow ? response : t("notif.wasInvited", names),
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
        loadFailed: initialAssignments === null,
        finalize,
        respond,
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
