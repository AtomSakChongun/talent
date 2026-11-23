import type { Metadata } from "next";
import { Suspense } from "react";
import { getEmployee } from "@/features/employees/api/get-employee";
import { EditProfileLink } from "@/features/employees/components/edit-profile-link";
import { EmployeeProfile } from "@/features/employees/components/employee-profile";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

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
  const employeeId = Number(id);
  // People added in this session only exist in the browser, so the
  // profile looks them up in the client store.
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
