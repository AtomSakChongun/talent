"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Employee, EmployeeSkill } from "@/types/models";

type SkillsStore = {
  skillsOf: (employeeId: number) => EmployeeSkill[];
  /** Every skill anyone has, with how many people have it. */
  skillCounts: Map<string, number>;
  saveSkills: (employeeId: number, skills: EmployeeSkill[]) => void;
};

const SkillsContext = createContext<SkillsStore | null>(null);

// Shared empty list so skillsOf() returns the same array every time for
// someone with no skills (components compare it to spot new data).
const NO_SKILLS: EmployeeSkill[] = [];

// One source of truth for everyone's skills: the profile, the skill editor,
// talent search and matching all read from here.
export function SkillsProvider({
  initialSkills,
  children,
}: {
  initialSkills: Record<number, EmployeeSkill[]>;
  children: ReactNode;
}) {
  const [skills, setSkills] = useState(initialSkills);
  // A refresh (router.refresh) brings a new initialSkills from the server;
  // take it so changes made by other people show up without a reload.
  const [fromServer, setFromServer] = useState(initialSkills);
  if (initialSkills !== fromServer) {
    setFromServer(initialSkills);
    setSkills(initialSkills);
  }
  const value = useMemo<SkillsStore>(
    () => ({
      skillsOf: (employeeId) => skills[employeeId] ?? NO_SKILLS,
      skillCounts: Object.values(skills)
        .flat()
        .reduce(
          (counts, skill) =>
            counts.set(skill.name, (counts.get(skill.name) ?? 0) + 1),
          new Map<string, number>(),
        ),
      saveSkills: (employeeId, next) =>
        setSkills((current) => ({ ...current, [employeeId]: next })),
    }),
    [skills],
  );
  return (
    <SkillsContext.Provider value={value}>{children}</SkillsContext.Provider>
  );
}

export function useSkills() {
  const store = useContext(SkillsContext);
  if (!store) throw new Error("useSkills must be used within SkillsProvider");
  return store;
}

// Employees with their skill names taken from the store, so an edit on the
// skills page shows up in search, coverage and match scores.
export function useSkilledEmployees(employees: Employee[]) {
  const { skillsOf } = useSkills();
  return useMemo(
    () =>
      employees.map((employee) => ({
        ...employee,
        skills: skillsOf(employee.id).map((skill) => skill.name),
      })),
    [employees, skillsOf],
  );
}

export function useSkilledEmployee(employee: Employee) {
  const [skilled] = useSkilledEmployees(useMemo(() => [employee], [employee]));
  return skilled;
}
