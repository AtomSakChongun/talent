import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEmployee } from "@/features/employees/api/get-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { EmployeeProfile } from "@/features/employees/components/employee-profile";

export async function generateStaticParams() {
  const employees = await getEmployees();
  return employees.map((employee) => ({ id: String(employee.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/talent/[id]">): Promise<Metadata> {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  return { title: employee?.name ?? "Employee" };
}

export default async function EmployeePage({
  params,
}: PageProps<"/talent/[id]">) {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  if (!employee) notFound();
  return <EmployeeProfile employee={employee} />;
}
