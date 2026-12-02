import Link from "next/link";
import { paths } from "@/config/paths";
import { getTranslator } from "@/lib/locale";
import { getSession } from "@/lib/session";
import { profileAccess } from "../utils/profile-access";

export async function EditProfileLink({ employeeId }: { employeeId: number }) {
  const user = await getSession();
  if (!profileAccess(user, employeeId)) return null;
  const t = await getTranslator();
  return (
    <Link className="button secondary" href={paths.editEmployee(employeeId)}>
      {user?.employeeId === employeeId
        ? t("editEmployee.selfTitle")
        : t("editEmployee.editProfile")}
    </Link>
  );
}
