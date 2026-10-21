import type { Metadata } from "next";
import { SmartMatching } from "@/features/staffing/components/smart-matching";

export const metadata: Metadata = { title: "Smart matching" };

export default function MatchingPage() {
  return <SmartMatching />;
}
