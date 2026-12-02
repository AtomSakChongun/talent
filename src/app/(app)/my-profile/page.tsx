import type { Metadata } from "next";
import { Suspense } from "react";
import { MyProfile } from "@/features/employees/components/my-profile";
import { ProfileSkeleton } from "@/features/employees/components/profile-skeleton";
import { getTranslator } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.myProfile") };
}

export default function MyProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <MyProfile />
    </Suspense>
  );
}
