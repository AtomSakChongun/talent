"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UserRole } from "@/types/models";

type RoleStore = {
  role: UserRole;
};

const RoleContext = createContext<RoleStore | null>(null);

// The signed-in account's role, from the backend's role_id (see ROLE_BY_ID).
// It can't be switched in the app: what someone sees follows their account.
export function RoleProvider({
  initialRole,
  children,
}: {
  initialRole: UserRole;
  children: ReactNode;
}) {
  return (
    <RoleContext.Provider value={{ role: initialRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const store = useContext(RoleContext);
  if (!store) throw new Error("useRole must be used within RoleProvider");
  return store;
}
