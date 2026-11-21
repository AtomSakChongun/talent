import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAccessRoles } from "@/features/employees/api/get-access-roles";
import { getJobPositions } from "@/features/employees/api/get-job-positions";
import { getLevels } from "@/features/employees/api/get-levels";
import { getTeamLeaders } from "@/features/employees/api/get-team-leaders";
import { AddEmployee } from "@/features/employees/components/add-employee";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Add employee" };

export default async function NewEmployeePage() {
  const user = await getSession();
  if (user?.role !== "Manager") notFound();
  const [teamLeads, accessRoles, levels, jobPositions] = await Promise.all([
    getTeamLeaders(),
    getAccessRoles(),
    getLevels(),
    getJobPositions(),
  ]);
  return (
    <AddEmployee
      teamLeads={teamLeads}
      accessRoles={accessRoles}
      levels={levels}
      jobPositions={jobPositions}
    />
  );
}
