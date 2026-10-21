import { employees, LEAD_ID } from "@/lib/mock-db";
import type { Employee } from "@/types/models";

export async function getCurrentLead(): Promise<Employee | undefined> {
  return employees.find((employee) => employee.id === LEAD_ID);
}
