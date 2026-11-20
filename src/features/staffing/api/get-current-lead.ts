import { employees, LEAD_ID } from "@/lib/mock-db";
import { getSession } from "@/lib/session";
import type { Employee } from "@/types/models";

// The team lead whose team the page shows: the signed-in lead, or the demo
// lead when someone else previews the Lead view.
export async function getCurrentLead(): Promise<Employee | undefined> {
  const session = await getSession();
  const leadId =
    session?.role === "Lead" && session.employeeId !== null
      ? session.employeeId
      : LEAD_ID;
  return employees.find((employee) => employee.id === leadId);
}
