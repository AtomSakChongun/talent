import type { Metadata } from "next";
import { Dashboard } from "@/features/dashboard/components/dashboard";
import { getTranslator } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.dashboard") };
}

export default function DashboardPage() {
  return <Dashboard />;
}
