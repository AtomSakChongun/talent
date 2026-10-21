import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentLead } from "@/features/staffing/api/get-current-lead";
import { TeamAssignments } from "@/features/staffing/components/team-assignments";

export const metadata: Metadata = { title: "Team assignments" };

export default async function AssignmentsPage() {
  const lead = await getCurrentLead();
  if (!lead) notFound();
  return <TeamAssignments lead={lead} />;
}
