import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { MyAssignments } from "@/features/staffing/components/my-assignments";

export const metadata: Metadata = { title: "My assignments" };

export default async function MyAssignmentsPage() {
  const employee = await getCurrentEmployee();
  if (!employee) notFound();
  return <MyAssignments employee={employee} />;
}
