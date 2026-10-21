import type { Metadata } from "next";
import { TalentProfiles } from "@/features/employees/components/talent-profiles";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Talent profiles" };

export default async function TalentPage() {
  const user = await getSession();
  return <TalentProfiles canAdd={user?.role === "Manager"} />;
}
