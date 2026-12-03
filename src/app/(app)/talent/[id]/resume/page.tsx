import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { paths } from "@/config/paths";
import { Resume } from "@/features/employees/components/resume";
import { ResumeSkeleton } from "@/features/employees/components/resume-skeleton";
import { getTranslator } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("resume.title") };
}

export default async function ResumePage({
  params,
}: PageProps<"/talent/[id]/resume">) {
  const { id } = await params;
  const t = await getTranslator();
  return (
    <>
      <BackLink href={paths.employee(Number(id))} label={t("resume.back")} />
      <Suspense fallback={<ResumeSkeleton />}>
        <Resume employeeId={Number(id)} />
      </Suspense>
    </>
  );
}
