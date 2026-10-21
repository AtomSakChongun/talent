"use client";

import { useRouter } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
import { EmployeeForm } from "./employee-form";

export function AddEmployee() {
  const router = useRouter();
  const { createEmployee, setNotice } = useEmployees();

  return (
    <>
      <BackLink href={paths.talent} label="Back to talent profiles" />
      <PageHeader
        title="Add employee"
        description="Create their profile, then add skills so Smart Matching can rank them for projects."
      />
      <EmployeeForm
        access="full"
        numbered
        submitLabel="Create profile"
        note="Next you’ll add their skills."
        cancelHref={paths.talent}
        onSubmit={(input) => {
          const employee = createEmployee(input);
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
