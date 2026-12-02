"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { createUserAction } from "../actions/create-user";
import type {
  AccessRoleOption,
  JobPositionOption,
  LevelOption,
  TeamLeadOption,
} from "../types";
import { EmployeeForm } from "./employee-form";

export function AddEmployee({
  teamLeads,
  accessRoles,
  levels,
  jobPositions,
  employmentTypes,
}: {
  /** From the backend; null when it couldn't be loaded. */
  teamLeads: TeamLeadOption[] | null;
  /** From the backend; null when it couldn't be loaded. */
  accessRoles: AccessRoleOption[] | null;
  /** From the backend; null when it couldn't be loaded. */
  levels: LevelOption[] | null;
  /** From the backend; null when it couldn't be loaded. */
  jobPositions: JobPositionOption[] | null;
  employmentTypes: JobPositionOption[] | null;
}) {
  const router = useRouter();
  const { createEmployee, setNotice } = useEmployees();
  // Next keeps this page mounted after navigating away, so start a fresh
  // form once a profile is created. A half-finished draft is still kept.
  const [formKey, setFormKey] = useState(0);

  return (
    <>
      <BackLink href={paths.talent} label="Back to talent profiles" />
      <PageHeader
        title="Add employee"
        description="Create their profile, then add skills so Smart Matching can rank them for projects."
      />
      <EmployeeForm
        key={formKey}
        access="full"
        teamLeads={teamLeads}
        accessRoles={accessRoles}
        levels={levels}
        jobPositions={jobPositions}
        employmentTypes={employmentTypes}
        numbered
        withPassword
        submitLabel="Create profile"
        note="Next you’ll add their skills."
        cancelHref={paths.talent}
        onSubmit={async (input, password) => {
          const result = await createUserAction(input, password);
          if (!result.ok) return result;
          // The rest of the app still reads people from the in-memory store.
          const employee = createEmployee(input, result.id);
          setFormKey((key) => key + 1);
          setNotice({
            employeeId: employee.id,
            text: `${employee.name} was added. Add skills so Smart Matching can rank them.`,
          });
          router.push(paths.employeeSkills(employee.id));
        }}
      />
    </>
  );
}
