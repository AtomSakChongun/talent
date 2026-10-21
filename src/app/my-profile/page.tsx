import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { EmployeeProfile } from "@/features/employees/components/employee-profile";

export const metadata: Metadata = { title: "My profile" };

export default async function MyProfilePage() {
  const employee = await getCurrentEmployee();
  if (!employee) notFound();
  return <EmployeeProfile employee={employee} />;
}
