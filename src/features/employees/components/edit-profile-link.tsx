import Link from "next/link";
import { paths } from "@/config/paths";
import { getSession } from "@/lib/session";
import { profileAccess } from "../utils/profile-access";

export async function EditProfileLink({ employeeId }: { employeeId: number }) {
  const user = await getSession();
  if (!profileAccess(user, employeeId)) return null;
  return (
    <Link className="button secondary" href={paths.editEmployee(employeeId)}>
      {user?.employeeId === employeeId ? "Update my profile" : "Edit profile"}
    </Link>
  );
}
