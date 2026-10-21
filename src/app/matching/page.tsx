import type { Metadata } from "next";
import { getEmployees } from "@/features/employees/api/get-employees";
import { SmartMatching } from "@/features/staffing/components/smart-matching";

export const metadata: Metadata = { title: "Smart matching" };

export default async function MatchingPage() {
  const employees = await getEmployees();
  return <SmartMatching employees={employees} />;
}
