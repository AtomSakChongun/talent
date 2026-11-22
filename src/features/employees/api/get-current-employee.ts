import { CURRENT_EMPLOYEE_ID } from "@/lib/mock-db";
import { getSession } from "@/lib/session";
import { getEmployee } from "./get-employee";

export async function getCurrentEmployee() {
  const session = await getSession();
  return getEmployee(session?.employeeId ?? CURRENT_EMPLOYEE_ID);
}
