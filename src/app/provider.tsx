"use client";

import type { ReactNode } from "react";
import {
  cancelSkillRequestAction,
  requestRaiseAction,
  reviewSkillRequestAction,
} from "@/features/employees/actions/skill-requests";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";
import { ShortlistProvider } from "@/features/staffing/stores/shortlist-store";
import { AssignmentsProvider } from "@/stores/assignments-store";
import { EmployeesProvider } from "@/stores/employees-store";
import { ProjectsProvider } from "@/stores/projects-store";
import { RoleProvider } from "@/stores/role-store";
import {
  SkillRequestsProvider,
  type SkillRequestActions,
} from "@/stores/skill-requests-store";
import { SkillsProvider } from "@/stores/skills-store";
import type {
  Assignment,
  Employee,
  EmployeeSkill,
  Project,
  SessionUser,
  SkillRequest,
} from "@/types/models";

// Server actions for skill requests, handed to the shared store.
const SKILL_REQUEST_ACTIONS: SkillRequestActions = {
  request: requestRaiseAction,
  review: reviewSkillRequestAction,
  cancel: cancelSkillRequestAction,
};

export function AppProvider({
  user,
  initialProjects,
  initialAssignments,
  initialSkills,
  initialEmployees,
  initialSkillRequests,
  currentEmployeeId,
  children,
}: {
  user: SessionUser;
  initialProjects: Project[];
  initialAssignments: Assignment[];
  initialSkills: Record<number, EmployeeSkill[]>;
  initialEmployees: Employee[];
  initialSkillRequests: SkillRequest[];
  currentEmployeeId: number;
  children: ReactNode;
}) {
  useRefreshOnFocus();
  return (
    <RoleProvider initialRole={user.role}>
      <ProjectsProvider initialProjects={initialProjects}>
        <EmployeesProvider initialEmployees={initialEmployees}>
          <AssignmentsProvider
            initialAssignments={initialAssignments}
            currentEmployeeId={currentEmployeeId}
          >
            <SkillsProvider initialSkills={initialSkills}>
              <SkillRequestsProvider
                initialRequests={initialSkillRequests}
                actions={SKILL_REQUEST_ACTIONS}
              >
                <ShortlistProvider>{children}</ShortlistProvider>
              </SkillRequestsProvider>
            </SkillsProvider>
          </AssignmentsProvider>
        </EmployeesProvider>
      </ProjectsProvider>
    </RoleProvider>
  );
}
