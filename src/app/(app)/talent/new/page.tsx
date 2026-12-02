import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAccessRoles } from "@/features/employees/api/get-access-roles";
import { getEmploymentTypes } from "@/features/employees/api/get-employment-types";
import { getJobPositions } from "@/features/employees/api/get-job-positions";
import { getLevels } from "@/features/employees/api/get-levels";
import { getTeamLeaders } from "@/features/employees/api/get-team-leaders";
import { AddEmployee } from "@/features/employees/components/add-employee";
import {
  canAddEmployees,
  canGrantRole,
} from "@/features/employees/utils/profile-access";
import { USER_ROLE_LABELS, USER_ROLES } from "@/types/models";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("addEmployee.title") };
}

export default async function NewEmployeePage() {
  const user = await getSession();
  if (!canAddEmployees(user)) notFound();
  const [teamLeads, accessRoles, levels, jobPositions, employmentTypes] =
    await Promise.all([
      getTeamLeaders(),
      getAccessRoles(),
      getLevels(),
      getJobPositions(),
      getEmploymentTypes(),
    ]);
  return (
    <AddEmployee
      teamLeads={teamLeads}
      // Team leads only see the roles they may give (Employee).
      accessRoles={(
        accessRoles ??
        USER_ROLES.map((role, index) => ({
          id: index + 1,
          value: role,
          label: USER_ROLE_LABELS[role],
        }))
      ).filter((role) => canGrantRole(user, role.value))}
      levels={levels}
      jobPositions={jobPositions}
      employmentTypes={employmentTypes}
    />
  );
}
