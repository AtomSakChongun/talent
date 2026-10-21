import { notFound } from "next/navigation";
import { getCurrentEmployee } from "../api/get-current-employee";
import { EditProfileLink } from "./edit-profile-link";
import { EmployeeProfile } from "./employee-profile";

export async function MyProfile() {
  const employee = await getCurrentEmployee();
  if (!employee) notFound();
  return (
    <EmployeeProfile
      employeeId={employee.id}
      editAction={<EditProfileLink employeeId={employee.id} />}
    />
  );
}
