import type { Metadata } from "next";
import { TalentProfiles } from "@/features/employees/components/talent-profiles";
import { canAddEmployees } from "@/features/employees/utils/profile-access";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Talent profiles" };

export default async function TalentPage() {
  const user = await getSession();
  return <TalentProfiles canAdd={canAddEmployees(user)} />;
}
