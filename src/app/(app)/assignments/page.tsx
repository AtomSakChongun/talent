import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEmployees } from "@/features/employees/api/get-employees";
import { TeamAssignments } from "@/features/staffing/components/team-assignments";
import { currentLeadOf } from "@/features/staffing/utils/current-lead";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("teamPage.leadTitle") };
}

export default async function AssignmentsPage() {
  // Session first: it reads cookies, which keeps this page out of the
  // prerender before the API call (which also needs them) runs.
  const user = await getSession();
  const employees = await getEmployees();
  const lead = currentLeadOf(employees, user);
  if (!lead) notFound();
  return <TeamAssignments lead={lead} />;
}
