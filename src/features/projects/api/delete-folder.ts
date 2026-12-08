import { apiFetch } from "@/lib/api-client";

/** DELETE /folders/{id} — with every subfolder and file inside. */
export async function deleteFolder(
  id: number,
): Promise<{ deletedFolders: number; deletedDocuments: number }> {
  const body = await apiFetch<{
    deleted_folders: number;
    deleted_documents: number;
  }>(`/folders/${id}`, { method: "DELETE" });
  return {
    deletedFolders: body.deleted_folders,
    deletedDocuments: body.deleted_documents,
  };
}
