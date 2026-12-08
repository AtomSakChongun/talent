import { apiFetch } from "@/lib/api-client";
import type { DocumentFolder } from "../types";
import { toFolder, type FolderResponse } from "./document-response";

/** PATCH /folders/{id} — only the name can change; folders don't move. */
export async function renameFolder(
  id: number,
  name: string,
): Promise<DocumentFolder> {
  return toFolder(
    await apiFetch<FolderResponse>(`/folders/${id}`, {
      method: "PATCH",
      body: { name },
    }),
  );
}
