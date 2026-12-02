import type { Metadata } from "next";
import { getJobPositions } from "@/features/employees/api/get-job-positions";
import { ProjectRequirements } from "@/features/projects/components/project-requirements";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the form's choices on the server before rendering, like the (app)
// layout.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("meta.projects") };
}

export default async function ProjectsPage() {
  // Session first: it keeps this page out of the prerender, since the API
  // call needs cookies.
  await getSession();
  const jobPositions = await getJobPositions();
  return <ProjectRequirements jobPositions={jobPositions} />;
}
