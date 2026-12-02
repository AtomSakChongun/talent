import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { paths } from "@/config/paths";
import { getAccessRoles } from "@/features/employees/api/get-access-roles";
import { getEmployee } from "@/features/employees/api/get-employee";
import { getEmploymentTypes } from "@/features/employees/api/get-employment-types";
import { getJobPositions } from "@/features/employees/api/get-job-positions";
import { getLevels } from "@/features/employees/api/get-levels";
import { getTeamLeaders } from "@/features/employees/api/get-team-leaders";
import { EditEmployee } from "@/features/employees/components/edit-employee";
import { profileAccess } from "@/features/employees/utils/profile-access";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/talent/[id]/edit">): Promise<Metadata> {
  const { id } = await params;
  const employee = await getEmployee(Number(id));
  const t = await getTranslator();
  return {
    title: employee
      ? t("editEmployee.title", { name: employee.name })
      : t("editEmployee.editProfile"),
  };
}

export default async function EditEmployeePage({
  params,
}: PageProps<"/talent/[id]/edit">) {
  const { id } = await params;
  const employeeId = Number(id);
  const user = await getSession();
  const access = profileAccess(user, employeeId);
  if (!access) notFound();
  // People editing their own profile change only their name, experience
  // and description, so the dropdowns are for managers.
  const full = access === "full";
  const [jobPositions, teamLeads, accessRoles, levels, employmentTypes] =
    await Promise.all([
      full ? getJobPositions() : undefined,
      full ? getTeamLeaders() : undefined,
      full ? getAccessRoles() : undefined,
      full ? getLevels() : undefined,
      full ? getEmploymentTypes() : undefined,
    ]);
  return (
    <EditEmployee
      employeeId={employeeId}
      access={access}
      teamLeads={teamLeads}
      accessRoles={accessRoles}
      levels={levels}
      jobPositions={jobPositions}
      employmentTypes={employmentTypes}
      profileHref={
        user?.role === "Employee" ? paths.myProfile : paths.employee(employeeId)
      }
    />
  );
}
