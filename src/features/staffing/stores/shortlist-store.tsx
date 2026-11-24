"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// The lead's draft for one project before requests are sent.
type Draft = {
  shortlist: number[];
  confirmed: number[];
};

type ShortlistStore = {
  getShortlist: (projectId: number) => number[];
  toggle: (projectId: number, employeeId: number) => void;
  remove: (projectId: number, employeeId: number) => void;
  getConfirmed: (projectId: number) => number[];
  toggleConfirmed: (projectId: number, employeeId: number) => void;
  /** Forget people whose request was sent. */
  clearSent: (projectId: number, employeeIds: number[]) => void;
};

const EMPTY_DRAFT: Draft = { shortlist: [], confirmed: [] };

const ShortlistContext = createContext<ShortlistStore | null>(null);

// Kept per project so a new project starts empty, and shared by the project
// page and Smart Matching so a draft survives moving between them.
export function ShortlistProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});

  const draftOf = (projectId: number) => drafts[projectId] ?? EMPTY_DRAFT;

  function update(projectId: number, change: (draft: Draft) => Draft) {
    setDrafts((current) => ({
      ...current,
      [projectId]: change(current[projectId] ?? EMPTY_DRAFT),
    }));
  }

  const without = (ids: number[], id: number) => ids.filter((x) => x !== id);
  const flip = (ids: number[], id: number) =>
    ids.includes(id) ? without(ids, id) : [...ids, id];

  const toggle = (projectId: number, employeeId: number) =>
    update(projectId, (draft) => ({
      ...draft,
      shortlist: flip(draft.shortlist, employeeId),
      confirmed: without(draft.confirmed, employeeId),
    }));

  const remove = (projectId: number, employeeId: number) =>
    update(projectId, (draft) => ({
      ...draft,
      shortlist: without(draft.shortlist, employeeId),
      confirmed: without(draft.confirmed, employeeId),
    }));

  const toggleConfirmed = (projectId: number, employeeId: number) =>
    update(projectId, (draft) => ({
      ...draft,
      confirmed: flip(draft.confirmed, employeeId),
    }));

  const clearSent = (projectId: number, employeeIds: number[]) =>
    update(projectId, (draft) => ({
      shortlist: draft.shortlist.filter((id) => !employeeIds.includes(id)),
      confirmed: draft.confirmed.filter((id) => !employeeIds.includes(id)),
    }));

  return (
    <ShortlistContext.Provider
      value={{
        getShortlist: (projectId) => draftOf(projectId).shortlist,
        toggle,
        remove,
        getConfirmed: (projectId) => draftOf(projectId).confirmed,
        toggleConfirmed,
        clearSent,
      }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  const store = useContext(ShortlistContext);
  if (!store)
    throw new Error("useShortlist must be used within ShortlistProvider");
  return store;
}
