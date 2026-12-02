import type { Metadata } from "next";
import { SmartMatching } from "@/features/staffing/components/smart-matching";
import { getTranslator } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("matching.title") };
}

export default function MatchingPage() {
  return <SmartMatching />;
}
