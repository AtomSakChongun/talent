import { redirect } from "next/navigation";
import { AppShell } from "@/components/layouts/app-shell";
import { paths } from "@/config/paths";
import { logout } from "@/features/auth/actions/logout";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { getSkillProfiles } from "@/features/employees/api/get-skill-profiles";
import { getSkillRequests } from "@/features/employees/api/get-skill-requests";
import { getAllProjects } from "@/features/projects/api/get-projects";
import { getAssignments } from "@/features/staffing/api/get-assignments";
import { getSession } from "@/lib/session";
import { AppProvider } from "../provider";

// Every page here reads the session cookie and loads the signed-in person's
// data before rendering, so navigations into this area wait on the server.
// That's intended: opt out of instant-navigation validation for it.
// https://nextjs.org/docs/app/guides/instant-navigation#opting-out
export const instant = false;

// Everything behind sign-in. The proxy already redirects signed-out
// visitors; this check is the authoritative one.
export default async function SignedInLayout({ children }: LayoutProps<"/">) {
  const user = await getSession();
  if (!user) redirect(paths.login);

  const [projects, assignments, employees, currentEmployee, skills, requests] =
    await Promise.all([
      getAllProjects(),
      getAssignments(),
      getEmployees(),
      getCurrentEmployee(),
      getSkillProfiles(),
      getSkillRequests(),
    ]);

  return (
    // A new sign-in starts with empty stores, whoever it is.
    <AppProvider
      key={`${user.email}:${user.expiresAt}`}
      user={user}
      initialProjects={projects}
      initialAssignments={assignments}
      initialSkills={skills}
      initialEmployees={employees}
      initialSkillRequests={requests}
      currentEmployeeId={currentEmployee?.id ?? 0}
    >
      <AppShell user={user} logoutAction={logout}>
        {children}
      </AppShell>
    </AppProvider>
  );
}
