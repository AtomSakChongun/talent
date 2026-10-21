import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { MyAssignments } from "@/features/staffing/components/my-assignments";

export const metadata: Metadata = { title: "My assignments" };

export default async function MyAssignmentsPage() {
  const [employee, employees] = await Promise.all([
    getCurrentEmployee(),
    getEmployees(),
  ]);
  if (!employee) notFound();
  return <MyAssignments employee={employee} employees={employees} />;
}
