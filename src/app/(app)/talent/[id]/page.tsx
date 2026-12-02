import type { Metadata } from "next";
import { Suspense } from "react";
import { getEmployee } from "@/features/employees/api/get-employee";
import { EditProfileLink } from "@/features/employees/components/edit-profile-link";
import { EmployeeProfile } from "@/features/employees/components/employee-profile";
import { getTranslator } from "@/lib/locale";

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/talent/[id]">): Promise<Metadata> {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  const t = await getTranslator();
  return { title: employee?.name ?? t("common.employee") };
}

export default async function EmployeePage({
  params,
}: PageProps<"/talent/[id]">) {
  const { id } = await params;
  const employeeId = Number(id);
  return (
    <EmployeeProfile
      employeeId={employeeId}
      editAction={
        <Suspense fallback={null}>
          <EditProfileLink employeeId={employeeId} />
        </Suspense>
      }
    />
  );
}
