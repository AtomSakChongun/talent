"use client";

import type { ReactNode } from "react";
import { ShortlistProvider } from "@/features/staffing/stores/shortlist-store";
import { AssignmentsProvider } from "@/stores/assignments-store";
import { EmployeesProvider } from "@/stores/employees-store";
import { ProjectsProvider } from "@/stores/projects-store";
import { RoleProvider } from "@/stores/role-store";
import { SkillsProvider } from "@/stores/skills-store";
import type {
  Assignment,
  Employee,
  EmployeeSkill,
  Project,
  SessionUser,
} from "@/types/models";

export function AppProvider({
  user,
  initialProjects,
  initialAssignments,
  initialSkills,
  initialEmployees,
  currentEmployeeId,
  children,
}: {
  user: SessionUser;
  initialProjects: Project[];
  initialAssignments: Assignment[];
  initialSkills: Record<number, EmployeeSkill[]>;
  initialEmployees: Employee[];
  currentEmployeeId: number;
  children: ReactNode;
}) {
  return (
    <RoleProvider initialRole={user.role}>
      <ProjectsProvider initialProjects={initialProjects}>
        <EmployeesProvider initialEmployees={initialEmployees}>
          <AssignmentsProvider
            initialAssignments={initialAssignments}
            currentEmployeeId={currentEmployeeId}
          >
            <SkillsProvider initialSkills={initialSkills}>
              <ShortlistProvider>{children}</ShortlistProvider>
            </SkillsProvider>
          </AssignmentsProvider>
        </EmployeesProvider>
      </ProjectsProvider>
    </RoleProvider>
  );
}
