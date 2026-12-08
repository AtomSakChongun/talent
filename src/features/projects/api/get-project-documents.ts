import { apiFetch } from "@/lib/api-client";
import type { ProjectDocuments } from "../types";
import {
  toDocument,
  toFolder,
  type DocumentResponse,
  type FolderResponse,
} from "./document-response";

/** GET /projects/{id}/documents — every folder and finished upload. */
export async function getProjectDocuments(
  projectId: number,
): Promise<ProjectDocuments> {
  const body = await apiFetch<{
    folders: FolderResponse[];
    documents: DocumentResponse[];
  }>(`/projects/${projectId}/documents`);
  return {
    folders: body.folders.map(toFolder),
    documents: body.documents.map(toDocument),
  };
}

/** For pages: null when the documents couldn't be loaded. */
export async function loadProjectDocuments(projectId: number) {
  try {
    return await getProjectDocuments(projectId);
  } catch (error) {
    console.error(`GET /projects/${projectId}/documents failed`, error);
    return null;
  }
}
