import type { Metadata } from "next";
import { getEmployees } from "@/features/employees/api/get-employees";
import { TalentProfiles } from "@/features/employees/components/talent-profiles";

export const metadata: Metadata = { title: "Talent profiles" };

export default async function TalentPage() {
  const employees = await getEmployees();
  return <TalentProfiles employees={employees} />;
}
