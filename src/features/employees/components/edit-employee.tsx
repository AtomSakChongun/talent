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
  const router = useRouter();
  const { employeeById, updateEmployee, setNotice } = useEmployees();
  const employee = employeeById(employeeId);
  if (!employee) return <EmployeeNotFound />;
  const self = access === "self";

  return (
    <>
      <BackLink href={profileHref} label="Back to profile" />
      <PageHeader
        title={self ? "Update my profile" : `Edit ${employee.name}`}
        description={
          self
            ? "Keep your details current. Your manager sets your job position, level, team lead and email."
            : `Changes show up everywhere ${employee.name.split(" ")[0]} appears: talent search, matching and team assignments.`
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
        submitLabel="Save changes"
        note="Skills are edited on their own page."
        cancelHref={profileHref}
        onSubmit={async (input) => {
          const result = await updateUserAction(employee.id, input);
          if (!result.ok) return result;
          updateEmployee(employee.id, input);
          setNotice({ employeeId: employee.id, text: "Profile updated." });
          router.push(profileHref);
        }}
      />
    </>
  );
}
