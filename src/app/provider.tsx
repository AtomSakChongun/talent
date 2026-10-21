"use client";

import type { ReactNode } from "react";
import { ShortlistProvider } from "@/features/staffing/stores/shortlist-store";
import { AssignmentsProvider } from "@/stores/assignments-store";
import { ProjectsProvider } from "@/stores/projects-store";
import { RoleProvider } from "@/stores/role-store";
import { SkillsProvider } from "@/stores/skills-store";
import type {
  Assignment,
  Employee,
  EmployeeSkill,
  Project,
} from "@/types/models";

export function AppProvider({
  initialProjects,
  initialAssignments,
  initialSkills,
  employees,
  currentEmployeeId,
  children,
}: {
  initialProjects: Project[];
  initialAssignments: Assignment[];
  initialSkills: Record<number, EmployeeSkill[]>;
  employees: Employee[];
  currentEmployeeId: number;
  children: ReactNode;
}) {
  return (
    <RoleProvider>
      <ProjectsProvider initialProjects={initialProjects}>
        <AssignmentsProvider
          initialAssignments={initialAssignments}
          employees={employees}
          currentEmployeeId={currentEmployeeId}
        >
          <SkillsProvider initialSkills={initialSkills}>
            <ShortlistProvider>{children}</ShortlistProvider>
          </SkillsProvider>
        </AssignmentsProvider>
      </ProjectsProvider>
    </RoleProvider>
  );
}
