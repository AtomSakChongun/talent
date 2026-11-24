"use client";

import type { ReactNode } from "react";
import {
  cancelSkillRequestAction,
  requestRaiseAction,
  reviewSkillRequestAction,
} from "@/features/employees/actions/skill-requests";
import {
  createProjectAction,
  deleteProjectAction,
  endProjectAction,
  updateProjectAction,
} from "@/features/projects/actions/projects";
import {
  inviteAction,
  respondAction,
} from "@/features/staffing/actions/assignments";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";
import { ShortlistProvider } from "@/features/staffing/stores/shortlist-store";
import {
  AssignmentsProvider,
  type AssignmentActions,
} from "@/stores/assignments-store";
import { EmployeesProvider } from "@/stores/employees-store";
import { ProjectsProvider, type ProjectActions } from "@/stores/projects-store";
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

const PROJECT_ACTIONS: ProjectActions = {
  create: createProjectAction,
  update: updateProjectAction,
  remove: deleteProjectAction,
  end: endProjectAction,
};

const ASSIGNMENT_ACTIONS: AssignmentActions = {
  invite: inviteAction,
  respond: respondAction,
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
  initialProjects: Project[] | null;
  initialAssignments: Assignment[] | null;
  initialSkills: Record<number, EmployeeSkill[]>;
  initialEmployees: Employee[];
  initialSkillRequests: SkillRequest[];
  currentEmployeeId: number;
  children: ReactNode;
}) {
  useRefreshOnFocus();
  return (
    <RoleProvider initialRole={user.role}>
      <ProjectsProvider
        initialProjects={initialProjects}
        actions={PROJECT_ACTIONS}
      >
        <EmployeesProvider initialEmployees={initialEmployees}>
          <AssignmentsProvider
            initialAssignments={initialAssignments}
            currentEmployeeId={currentEmployeeId}
            actions={ASSIGNMENT_ACTIONS}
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
