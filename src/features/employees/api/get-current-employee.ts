import { CURRENT_EMPLOYEE_ID } from "@/lib/mock-db";
import { getSession } from "@/lib/session";
import { getEmployee } from "./get-employee";

// The signed-in person. Accounts that aren't staffable themselves (a People
// Operations manager) fall back to the demo employee so the Employee view
// still has someone to show.
export async function getCurrentEmployee() {
  const session = await getSession();
  return getEmployee(session?.employeeId ?? CURRENT_EMPLOYEE_ID);
}
