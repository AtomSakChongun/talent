import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { MyAssignments } from "@/features/staffing/components/my-assignments";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export const metadata: Metadata = { title: "My assignments" };

export default async function MyAssignmentsPage() {
  const employee = await getCurrentEmployee();
  if (!employee) notFound();
  return <MyAssignments employee={employee} />;
}
