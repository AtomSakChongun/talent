import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { paths } from "@/config/paths";
import { getProjects } from "@/features/projects/api/get-projects";
import { ProjectBrief } from "@/features/projects/components/project-brief";
import { getEmployees } from "@/features/employees/api/get-employees";
import { ProjectStaffing } from "@/features/staffing/components/project-staffing";
import { currentLeadOf } from "@/features/staffing/utils/current-lead";
import { getSession } from "@/lib/session";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ id: String(project.id) }));
}

// Projects created in the browser live in the client store, so the brief and
// staffing components look the project up there and handle a missing id.
// Projects created in this session only exist in the browser, so their
// title falls back to "Project".
export async function generateMetadata({
  params,
}: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  const projects = await getProjects();
  const project = projects.find((item) => item.id === Number(id));
  return { title: project?.name ?? "Project" };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
  // Session first: it reads cookies, which keeps this page out of the
  // prerender before the API call (which also needs them) runs.
  const user = await getSession();
  const employees = await getEmployees();
  const lead = currentLeadOf(employees, user);
  if (!lead) notFound();
  const projectId = Number(id);

  return (
    <>
      <BackLink href={paths.projects} label="Back to projects" />
      <ProjectBrief projectId={projectId} />
      <ProjectStaffing projectId={projectId} lead={lead} />
    </>
  );
}
