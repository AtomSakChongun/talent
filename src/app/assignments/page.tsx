import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEmployees } from "@/features/employees/api/get-employees";
import { getCurrentLead } from "@/features/staffing/api/get-current-lead";
import { TeamAssignments } from "@/features/staffing/components/team-assignments";

export const metadata: Metadata = { title: "Team assignments" };

export default async function AssignmentsPage() {
  const [employees, lead] = await Promise.all([
    getEmployees(),
    getCurrentLead(),
  ]);
  if (!lead) notFound();
  return <TeamAssignments employees={employees} lead={lead} />;
}
