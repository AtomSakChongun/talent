import { employees } from "@/lib/mock-db";
import type { Employee } from "@/types/models";

export async function getEmployee(id: number): Promise<Employee | undefined> {
  return employees.find((employee) => employee.id === id);
}
