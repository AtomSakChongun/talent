"use client";

import { useRouter } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { useEmployees } from "@/stores/employees-store";
import { updateUserAction } from "../actions/update-user";
import type {
  AccessRoleOption,
  JobPositionOption,
  LevelOption,
  TeamLeadOption,
} from "../types";
import type { ProfileAccess } from "../utils/profile-access";
import { EmployeeForm } from "./employee-form";
import { EmployeeNotFound } from "./employee-not-found";
import { useLocale } from "@/stores/locale-store";

export function EditEmployee({
  employeeId,
  access,
  profileHref,
  teamLeads,
  accessRoles,
  levels,
  jobPositions,
  employmentTypes,
}: {
  employeeId: number;
  access: ProfileAccess;
  profileHref: string;
  /** Dropdown choices from the backend; only loaded for full access. */
  teamLeads?: TeamLeadOption[] | null;
  accessRoles?: AccessRoleOption[] | null;
  levels?: LevelOption[] | null;
  /** Only loaded for full access, like the other dropdowns. */
  jobPositions?: JobPositionOption[] | null;
  employmentTypes?: JobPositionOption[] | null;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const { employeeById, updateEmployee, setNotice } = useEmployees();
  const employee = employeeById(employeeId);
  if (!employee) return <EmployeeNotFound />;
  const self = access === "self";

  return (
    <>
      <BackLink href={profileHref} label={t("common.backToProfile")} />
      <PageHeader
        title={
          self
            ? t("editEmployee.selfTitle")
            : t("editEmployee.title", { name: employee.name })
        }
        description={
          self
            ? t("editEmployee.selfLede")
            : t("editEmployee.lede", { name: employee.firstName })
        }
      />
      <EmployeeForm
        employee={employee}
        access={access}
        teamLeads={teamLeads}
        accessRoles={accessRoles}
        levels={levels}
        jobPositions={jobPositions}
        employmentTypes={employmentTypes}
        submitLabel={t("common.saveChanges")}
        note={t("editEmployee.note")}
        cancelHref={profileHref}
        onSubmit={async (input) => {
          const result = await updateUserAction(employee.id, input);
          if (!result.ok) return result;
          updateEmployee(employee.id, input);
          setNotice({
            employeeId: employee.id,
            text: t("editEmployee.updated"),
          });
          router.push(profileHref);
        }}
      />
    </>
  );
}
