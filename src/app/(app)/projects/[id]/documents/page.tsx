import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { paths } from "@/config/paths";
import { getProject } from "@/features/projects/api/get-project";
import { loadProjectDocuments } from "@/features/projects/api/get-project-documents";
import { DocumentsLoadError } from "@/features/projects/components/documents-load-error";
import { ProjectDocuments } from "@/features/projects/components/project-documents";
import { ProjectLoadError } from "@/features/projects/components/project-load-error";
import { getSession } from "@/lib/session";
import { getTranslator } from "@/lib/locale";

// Loads the project on the server before rendering, like the (app) layout.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("docs.title") };
}

export default async function ProjectDocumentsPage({
  params,
}: PageProps<"/projects/[id]/documents">) {
  const { id } = await params;
  await getSession();
  const projectId = Number(id);
  const [project, documents, t] = await Promise.all([
    getProject(projectId),
    loadProjectDocuments(projectId),
    getTranslator(),
  ]);
  if (project === undefined) notFound();

  return (
    <>
      <BackLink href={paths.project(projectId)} label={t("docs.back")} />
      {project === null ? (
        <ProjectLoadError />
      ) : documents === null ? (
        <DocumentsLoadError />
      ) : (
        <ProjectDocuments loaded={project} initial={documents} />
      )}
    </>
  );
}
