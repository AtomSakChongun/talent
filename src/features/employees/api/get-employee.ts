import type { Employee } from "@/types/models";
import { getEmployees } from "./get-employees";

export async function getEmployee(id: number): Promise<Employee | undefined> {
  const employees = await getEmployees();
  return employees.find((employee) => employee.id === id);
}
