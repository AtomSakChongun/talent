import type { Metadata } from "next";
import { Dashboard } from "@/features/dashboard/components/dashboard";
import { getEmployees } from "@/features/employees/api/get-employees";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const employees = await getEmployees();
  return <Dashboard employees={employees} />;
}
