import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { AppShell } from "@/components/layouts/app-shell";
import { getCurrentEmployee } from "@/features/employees/api/get-current-employee";
import { getEmployees } from "@/features/employees/api/get-employees";
import { getSkillProfiles } from "@/features/employees/api/get-skill-profiles";
import { getProjects } from "@/features/projects/api/get-projects";
import { getAssignments } from "@/features/staffing/api/get-assignments";
import { AppProvider } from "./provider";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "TalentMatch", template: "%s · TalentMatch" },
  description: "Match the right people to the right projects.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [projects, assignments, employees, currentEmployee, skills] =
    await Promise.all([
      getProjects(),
      getAssignments(),
      getEmployees(),
      getCurrentEmployee(),
      getSkillProfiles(),
    ]);

  return (
    <html lang="en" className={dmSans.variable}>
      <body>
        <AppProvider
          initialProjects={projects}
          initialAssignments={assignments}
          initialSkills={skills}
          employees={employees}
          currentEmployeeId={currentEmployee?.id ?? 0}
        >
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
