"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { UserRole } from "@/types/models";

type RoleStore = {
  role: UserRole;
  setRole: (role: UserRole) => void;
};

const RoleContext = createContext<RoleStore | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>("Manager");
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
