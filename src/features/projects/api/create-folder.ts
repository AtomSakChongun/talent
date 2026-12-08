import { apiFetch } from "@/lib/api-client";
import type { DocumentFolder } from "../types";
import { toFolder, type FolderResponse } from "./document-response";

/** POST /projects/{id}/folders */
export async function createFolder(
  projectId: number,
  parentId: number | null,
  name: string,
): Promise<DocumentFolder> {
  return toFolder(
    await apiFetch<FolderResponse>(`/projects/${projectId}/folders`, {
      method: "POST",
      body: { name, parent_id: parentId },
    }),
  );
}
