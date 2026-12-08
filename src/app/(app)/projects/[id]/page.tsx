import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { paths } from "@/config/paths";
import { getProject } from "@/features/projects/api/get-project";
import { loadProjectDocuments } from "@/features/projects/api/get-project-documents";
import { ProjectBrief } from "@/features/projects/components/project-brief";
import { ProjectLoadError } from "@/features/projects/components/project-load-error";
import { ProjectStaffing } from "@/features/staffing/components/project-staffing";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the signed-in person's data on the server before rendering (see
// the (app) layout), so navigating here waits for it. Opt out of
// instant-navigation validation like the layout does.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  await getSession();
  const t = await getTranslator();
  const project = await getProject(Number(id));
  return { title: project?.name ?? t("meta.project") };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
  // Session first: it keeps this page out of the prerender, since the API
  // call needs cookies.
  await getSession();
  const projectId = Number(id);
  const [project, documents, t] = await Promise.all([
    getProject(projectId),
    loadProjectDocuments(projectId),
    getTranslator(),
  ]);

  return (
    <>
      <BackLink href={paths.projects} label={t("brief.back")} />
      {project === null ? (
        <ProjectLoadError />
      ) : (
        <>
          <ProjectBrief
            projectId={projectId}
            loaded={project}
            documentCount={documents?.documents.length ?? 0}
          />
          <ProjectStaffing projectId={projectId} loaded={project} />
        </>
      )}
    </>
  );
}
