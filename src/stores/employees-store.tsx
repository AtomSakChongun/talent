"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { AvatarColor, Employee } from "@/types/models";

export type EmployeeInput = Pick<
  Employee,
  "name" | "email" | "role" | "level" | "experience" | "goal" | "teamLeadId"
>;

/** A one-off confirmation for the page the person lands on after saving. */
export type EmployeeNotice = { employeeId: number; text: string };

type EmployeesStore = {
  employees: Employee[];
  employeeById: (id: number) => Employee | undefined;
  createEmployee: (input: EmployeeInput) => Employee;
  updateEmployee: (id: number, changes: Partial<EmployeeInput>) => void;
  notice: EmployeeNotice | null;
  setNotice: (notice: EmployeeNotice | null) => void;
  clearNotice: () => void;
};

const AVATAR_COLORS: AvatarColor[] = [
  "mint",
  "blue",
  "violet",
  "amber",
  "rose",
  "cyan",
];

const EmployeesContext = createContext<EmployeesStore | null>(null);

export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (words[0][0] + last).toUpperCase();
}

export function avatarColorFor(id: number): AvatarColor {
  return AVATAR_COLORS[(id - 1) % AVATAR_COLORS.length];
}

export function nextEmployeeId(employees: Employee[]) {
  return Math.max(0, ...employees.map((employee) => employee.id)) + 1;
}

// Everyone in the directory. Talent, profiles, matching, team assignments
// and the bell all read people from here, so an edit shows up everywhere.
export function EmployeesProvider({
  initialEmployees,
  children,
}: {
  initialEmployees: Employee[];
  children: ReactNode;
}) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [notice, setNotice] = useState<EmployeeNotice | null>(null);
  const clearNotice = useCallback(() => setNotice(null), []);

  function createEmployee(input: EmployeeInput) {
    const id = nextEmployeeId(employees);
    const employee: Employee = {
      ...input,
      id,
      initials: initialsOf(input.name),
      color: avatarColorFor(id),
      skills: [],
    };
    setEmployees((current) => [...current, employee]);
    return employee;
  }

  function updateEmployee(id: number, changes: Partial<EmployeeInput>) {
    setEmployees((current) =>
      current.map((employee) =>
        employee.id === id
          ? {
              ...employee,
              ...changes,
              initials: initialsOf(changes.name ?? employee.name),
            }
          : employee,
      ),
    );
  }

  return (
    <EmployeesContext.Provider
      value={{
        employees,
        employeeById: (id) => employees.find((employee) => employee.id === id),
        createEmployee,
        updateEmployee,
        notice,
        setNotice,
        clearNotice,
      }}
    >
      {children}
    </EmployeesContext.Provider>
  );
}

export function useEmployees() {
  const store = useContext(EmployeesContext);
  if (!store)
    throw new Error("useEmployees must be used within EmployeesProvider");
  return store;
}
