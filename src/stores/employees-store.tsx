"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { Employee } from "@/types/models";
import { avatarColorFor } from "@/utils/avatar-color";
import { fullName, initialsOf } from "@/utils/person-name";

export type EmployeeInput = Pick<
  Employee,
  | "firstName"
  | "lastName"
  | "email"
  | "role"
  | "level"
  | "experience"
  | "goal"
  | "accessRole"
  | "teamLeadId"
  | "employeeCode"
  | "employment"
>;

/** A one-off confirmation for the page the person lands on after saving. */
export type EmployeeNotice = {
  employeeId: number;
  text: string;
  /** Errors look different and stay until dismissed. */
  tone?: "success" | "error";
};

type EmployeesStore = {
  employees: Employee[];
  employeeById: (id: number) => Employee | undefined;
  /** Pass the backend's id when there is one; otherwise the next free id. */
  createEmployee: (input: EmployeeInput, id?: number | null) => Employee;
  updateEmployee: (id: number, changes: Partial<EmployeeInput>) => void;
  notice: EmployeeNotice | null;
  setNotice: (notice: EmployeeNotice | null) => void;
  clearNotice: () => void;
};

const EmployeesContext = createContext<EmployeesStore | null>(null);

// A team lead leads their own team; a manager sits above teams.
function teamLeadFor(
  id: number,
  person: Pick<Employee, "accessRole" | "teamLeadId">,
) {
  if (person.accessRole === "Lead") return id;
  if (person.accessRole === "Manager") return null;
  return person.teamLeadId;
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

  function createEmployee(input: EmployeeInput, backendId?: number | null) {
    const id = backendId ?? nextEmployeeId(employees);
    const employee: Employee = {
      ...input,
      id,
      name: fullName(input.firstName, input.lastName),
      initials: initialsOf(input.firstName, input.lastName),
      teamLeadId: teamLeadFor(id, input),
      color: avatarColorFor(id),
      skills: [],
    };
    setEmployees((current) => [...current, employee]);
    return employee;
  }

  function updateEmployee(id: number, changes: Partial<EmployeeInput>) {
    setEmployees((current) =>
      current.map((employee) => {
        if (employee.id !== id) return employee;
        const next = { ...employee, ...changes };
        return {
          ...next,
          name: fullName(next.firstName, next.lastName),
          initials: initialsOf(next.firstName, next.lastName),
          teamLeadId: teamLeadFor(id, next),
        };
      }),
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
