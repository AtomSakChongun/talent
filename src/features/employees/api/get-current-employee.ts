import { CURRENT_EMPLOYEE_ID } from "@/lib/mock-db";
import { getEmployee } from "./get-employee";

export async function getCurrentEmployee() {
  return getEmployee(CURRENT_EMPLOYEE_ID);
}
