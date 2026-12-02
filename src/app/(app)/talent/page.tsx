import type { Metadata } from "next";
import { TalentProfiles } from "@/features/employees/components/talent-profiles";
import { canAddEmployees } from "@/features/employees/utils/profile-access";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("talent.title") };
}

export default async function TalentPage() {
  const user = await getSession();
  return <TalentProfiles canAdd={canAddEmployees(user)} />;
}
