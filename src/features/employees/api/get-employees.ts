import { employees } from "@/lib/mock-db";
import type { Employee } from "@/types/models";

export async function getEmployees(): Promise<Employee[]> {
  return employees;
}
