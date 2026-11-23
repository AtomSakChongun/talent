import type { Employee, SessionUser } from "@/types/models";

// The team lead whose team a page shows: the signed-in lead, or the first
// team lead when someone else (a manager) views it.
export function currentLeadOf(
  employees: Employee[],
  user: SessionUser | null,
): Employee | undefined {
  const leads = employees.filter((employee) => employee.accessRole === "Lead");
  return (
    (user?.role === "Lead"
      ? leads.find((lead) => lead.id === user.employeeId)
      : undefined) ?? leads[0]
  );
}
