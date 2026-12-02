import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getJobPositions } from "@/features/employees/api/get-job-positions";
import { getProject } from "@/features/projects/api/get-project";
import { EditProject } from "@/features/projects/components/edit-project";
import { ProjectLoadError } from "@/features/projects/components/project-load-error";
import { getSession } from "@/lib/session";
import { canManageProjects } from "@/utils/project-access";
import { getTranslator } from "@/lib/locale";

// Loads the project on the server before rendering, like the (app) layout.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("editProject.title") };
}

export default async function EditProjectPage({
  params,
}: PageProps<"/projects/[id]/edit">) {
  const { id } = await params;
  const user = await getSession();
  if (!user || !canManageProjects(user.role)) notFound();
  const [project, jobPositions] = await Promise.all([
    getProject(Number(id)),
    getJobPositions(),
  ]);
  if (project === undefined) notFound();
  if (project === null) return <ProjectLoadError />;
  return <EditProject project={project} jobPositions={jobPositions} />;
}
