import { redirect } from "next/navigation";
import { AppShell } from "@/components/layouts/app-shell";
import { paths } from "@/config/paths";
import { logout } from "@/features/auth/actions/logout";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { getSkillProfiles } from "@/features/employees/api/get-skill-profiles";
import { getProjects } from "@/features/projects/api/get-projects";
import { getAssignments } from "@/features/staffing/api/get-assignments";
import { getSession } from "@/lib/session";
import { AppProvider } from "../provider";

// Everything behind sign-in. The proxy already redirects signed-out
// visitors; this check is the authoritative one.
export default async function SignedInLayout({ children }: LayoutProps<"/">) {
  const user = await getSession();
  if (!user) redirect(paths.login);

  const [projects, assignments, employees, currentEmployee, skills] =
    await Promise.all([
      getProjects(),
      getAssignments(),
      getEmployees(),
      getCurrentEmployee(),
      getSkillProfiles(),
    ]);

  return (
    <AppProvider
      user={user}
      initialProjects={projects}
      initialAssignments={assignments}
      initialSkills={skills}
      initialEmployees={employees}
      currentEmployeeId={currentEmployee?.id ?? 0}
    >
      <AppShell user={user} logoutAction={logout}>
        {children}
      </AppShell>
    </AppProvider>
  );
}
