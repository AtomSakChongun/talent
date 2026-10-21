import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEmployee } from "@/features/employees/api/get-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { ManageSkills } from "@/features/employees/components/manage-skills";

export async function generateStaticParams() {
  const employees = await getEmployees();
  return employees.map((employee) => ({ id: String(employee.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/talent/[id]/skills">): Promise<Metadata> {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  return { title: employee ? `${employee.name} · Skills` : "Manage skills" };
}

export default async function EmployeeSkillsPage({
  params,
}: PageProps<"/talent/[id]/skills">) {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  if (!employee) notFound();
  return <ManageSkills employee={employee} />;
}
