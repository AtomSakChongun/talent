"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { UserRole } from "@/types/models";

type RoleStore = {
  role: UserRole;
  setRole: (role: UserRole) => void;
};

const RoleContext = createContext<RoleStore | null>(null);

// Starts as the signed-in account's role; the sidebar's demo switcher can
// change it to preview other roles.
export function RoleProvider({
  initialRole,
  children,
}: {
  initialRole: UserRole;
  children: ReactNode;
}) {
  const [role, setRole] = useState<UserRole>(initialRole);
  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const store = useContext(RoleContext);
  if (!store) throw new Error("useRole must be used within RoleProvider");
  return store;
}
