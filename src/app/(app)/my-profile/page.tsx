import type { Metadata } from "next";
import { Suspense } from "react";
import { MyProfile } from "@/features/employees/components/my-profile";
import { ProfileSkeleton } from "@/features/employees/components/profile-skeleton";

export const metadata: Metadata = { title: "My profile" };

export default function MyProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <MyProfile />
    </Suspense>
  );
}
