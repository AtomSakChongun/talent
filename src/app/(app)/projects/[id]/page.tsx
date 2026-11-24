import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { paths } from "@/config/paths";
import { getProject } from "@/features/projects/api/get-project";
import { ProjectBrief } from "@/features/projects/components/project-brief";
import { ProjectLoadError } from "@/features/projects/components/project-load-error";
import { ProjectStaffing } from "@/features/staffing/components/project-staffing";
import { getSession } from "@/lib/session";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  await getSession();
  const project = await getProject(Number(id));
  return { title: project?.name ?? "Project" };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
  // Session first: it keeps this page out of the prerender, since the API
  // call needs cookies.
  await getSession();
  const projectId = Number(id);
  const project = await getProject(projectId);

  return (
    <>
      <BackLink href={paths.projects} label="Back to projects" />
      {project === null ? (
        <ProjectLoadError />
      ) : (
        <>
          <ProjectBrief projectId={projectId} loaded={project} />
          <ProjectStaffing projectId={projectId} loaded={project} />
        </>
      )}
    </>
  );
}
