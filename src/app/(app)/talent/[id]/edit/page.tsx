import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { paths } from "@/config/paths";
import { getEmployee } from "@/features/employees/api/get-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { EditEmployee } from "@/features/employees/components/edit-employee";
import { profileAccess } from "@/features/employees/utils/profile-access";
import { getSession } from "@/lib/session";

export async function generateStaticParams() {
  const employees = await getEmployees();
  return employees.map((employee) => ({ id: String(employee.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/talent/[id]/edit">): Promise<Metadata> {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  return { title: employee ? `Edit ${employee.name}` : "Edit profile" };
}

export default async function EditEmployeePage({
  params,
}: PageProps<"/talent/[id]/edit">) {
  const { id } = await params;
  const employeeId = Number(id);
  const user = await getSession();
  const access = profileAccess(user, employeeId);
  if (!access) notFound();
  return (
    <EditEmployee
      employeeId={employeeId}
      access={access}
      profileHref={
        user?.role === "Employee" ? paths.myProfile : paths.employee(employeeId)
      }
    />
  );
}
