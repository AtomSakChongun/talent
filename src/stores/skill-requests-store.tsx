"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { useLocale } from "@/stores/locale-store";
import { useSkills } from "@/stores/skills-store";
import {
  SKILL_LEVELS,
  type SkillLevel,
  type SkillRequest,
  type UserRole,
} from "@/types/models";

// Employees can't raise their own proficiency: a raise becomes a request to
// their team lead, who approves or declines it. Lowering a level applies
// straight away. Requests live on the backend (/skill-requests); this store
// holds what the signed-in person may see and keeps every screen in step.

/** A bell item; shares the shape of assignment notifications. */
export type SkillRequestNotification = {
  key: string;
  text: string;
  href: string;
  at: string;
};

type Result<T = void> = { ok: true; value: T } | { ok: false; message: string };

/**
 * Server calls, passed in by the app so this shared store doesn't import a
 * feature. Each resolves with the backend's answer or a readable error.
 */
export type SkillRequestActions = {
  request: (
    skillMatrixId: number,
    to: SkillLevel,
  ) => Promise<
    { ok: true; request: SkillRequest } | { ok: false; message: string }
  >;
  review: (
    id: number,
    approve: boolean,
  ) => Promise<
    { ok: true; request: SkillRequest } | { ok: false; message: string }
  >;
  cancel: (
    id: number,
  ) => Promise<{ ok: true } | { ok: false; message: string }>;
};

type SkillRequestsStore = {
  requests: SkillRequest[];
  /** The open request for one of someone's skills, if any. */
  pendingFor: (employeeId: number, skill: string) => SkillRequest | undefined;
  /** Open requests from the people a lead reviews (everyone for managers). */
  pendingForReviewer: (reviewerId: number, role: UserRole) => SkillRequest[];
  /** Ask to raise a skill. The skill must be saved on the backend. */
  requestRaise: (
    employeeId: number,
    skill: string,
    to: SkillLevel,
  ) => Promise<Result>;
  cancel: (id: number) => Promise<Result>;
  approve: (id: number) => Promise<Result>;
  decline: (id: number) => Promise<Result>;
  getNotifications: (
    role: UserRole,
    currentEmployeeId: number,
  ) => SkillRequestNotification[];
};

/** True when moving from one level to the other is a raise. */
export function isRaise(from: SkillLevel, to: SkillLevel) {
  return SKILL_LEVELS.indexOf(to) > SKILL_LEVELS.indexOf(from);
}

// Answers older than this are history, not news, so the bell skips them.
const NEWS_DAYS = 14;

const SkillRequestsContext = createContext<SkillRequestsStore | null>(null);

export function SkillRequestsProvider({
  initialRequests,
  actions,
  children,
}: {
  initialRequests: SkillRequest[];
  actions: SkillRequestActions;
  children: ReactNode;
}) {
  const { t } = useLocale();
  const { employeeById } = useEmployees();
  const { skillsOf, saveSkills } = useSkills();
  const [requests, setRequests] = useState(initialRequests);
  // A refresh (router.refresh) brings the server's latest requests, e.g. one
  // a lead approved in their own session; take them in place of ours.
  const [fromServer, setFromServer] = useState(initialRequests);
  if (initialRequests !== fromServer) {
    setFromServer(initialRequests);
    setRequests(initialRequests);
  }

  // Put the backend's copy of a request in place of ours.
  function upsert(request: SkillRequest) {
    setRequests((current) => [
      ...current.filter((item) => item.id !== request.id),
      request,
    ]);
  }

  const pendingFor = (employeeId: number, skill: string) =>
    requests.find(
      (item) =>
        item.employeeId === employeeId &&
        item.skill === skill &&
        item.status === "Pending",
    );

  function pendingForReviewer(reviewerId: number, role: UserRole) {
    if (role === "Employee") return [];
    return requests.filter((item) => {
      if (item.status !== "Pending") return false;
      if (role === "Manager") return true;
      // A lead reviews their own team, never their own requests.
      const person = employeeById(item.employeeId);
      return person?.teamLeadId === reviewerId && person.id !== reviewerId;
    });
  }

  async function requestRaise(
    employeeId: number,
    skill: string,
    to: SkillLevel,
  ): Promise<Result> {
    const matrixId = skillsOf(employeeId).find(
      (item) => item.name === skill,
    )?.matrixId;
    if (matrixId === undefined) {
      return {
        ok: false,
        message: t("requests.err.notSaved", { skill }),
      };
    }
    const result = await actions.request(matrixId, to);
    if (!result.ok) return result;
    upsert(result.request);
    return { ok: true, value: undefined };
  }

  async function cancel(id: number): Promise<Result> {
    const result = await actions.cancel(id);
    if (!result.ok) return result;
    setRequests((current) => current.filter((item) => item.id !== id));
    return { ok: true, value: undefined };
  }

  async function respond(id: number, approve: boolean): Promise<Result> {
    const result = await actions.review(id, approve);
    if (!result.ok) return result;
    const request = result.request;
    upsert(request);
    // The backend already moved the level; mirror it so every screen and
    // match score updates without a reload.
    if (request.status === "Approved") {
      saveSkills(
        request.employeeId,
        skillsOf(request.employeeId).map((skill) =>
          skill.matrixId === request.skillMatrixId ||
          skill.name === request.skill
            ? { ...skill, level: request.to }
            : skill,
        ),
      );
    }
    return { ok: true, value: undefined };
  }

  function getNotifications(
    role: UserRole,
    currentEmployeeId: number,
  ): SkillRequestNotification[] {
    if (role === "Employee") {
      const since = Date.now() - NEWS_DAYS * 24 * 60 * 60 * 1000;
      return requests
        .filter(
          (item) =>
            item.employeeId === currentEmployeeId &&
            item.status !== "Pending" &&
            new Date(item.respondedAt ?? item.requestedAt).getTime() >= since,
        )
        .map((item) => ({
          key: `skill:${item.id}:${item.status}`,
          text:
            item.status === "Approved"
              ? t("notif.approved", { skill: item.skill, level: item.to })
              : t("notif.raiseDeclined", { skill: item.skill, level: item.to }),
          href: paths.employeeSkills(item.employeeId),
          at: item.respondedAt ?? item.requestedAt,
        }));
    }
    return pendingForReviewer(currentEmployeeId, role).map((item) => ({
      key: `skill:${item.id}:Pending`,
      text: t("notif.askedRaise", {
        name: employeeById(item.employeeId)?.name ?? t("notif.someone"),
        skill: item.skill,
        from: item.from,
        to: item.to,
      }),
      href: paths.employeeSkills(item.employeeId),
      at: item.requestedAt,
    }));
  }

  return (
    <SkillRequestsContext.Provider
      value={{
        requests,
        pendingFor,
        pendingForReviewer,
        requestRaise,
        cancel,
        approve: (id) => respond(id, true),
        decline: (id) => respond(id, false),
        getNotifications,
      }}
    >
      {children}
    </SkillRequestsContext.Provider>
  );
}

export function useSkillRequests() {
  const store = useContext(SkillRequestsContext);
  if (!store) {
    throw new Error(
      "useSkillRequests must be used within SkillRequestsProvider",
    );
  }
  return store;
}
