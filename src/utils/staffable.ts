import type { Employee } from "@/types/models";

// Managers oversee teams rather than join projects, so they never show up as
// candidates or as people free for new work. Team leads are staffable.
export function isStaffable(employee: Pick<Employee, "accessRole">) {
  return employee.accessRole !== "Manager";
}
