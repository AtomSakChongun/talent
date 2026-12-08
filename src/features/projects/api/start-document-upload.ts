import { apiFetch } from "@/lib/api-client";
import type { DocumentCategory, UploadTicket } from "../types";
import { toDocument, type DocumentResponse } from "./document-response";

export type StartUploadInput = {
  fileName: string;
  size: number;
  mimeType: string;
  folderId: number | null;
  name: string;
  category: DocumentCategory;
};

/** POST /projects/{id}/documents — a pending row and a signed upload URL. */
export async function startDocumentUpload(
  projectId: number,
  input: StartUploadInput,
): Promise<UploadTicket> {
  const body = await apiFetch<{
    document: DocumentResponse;
    upload_url: string;
  }>(`/projects/${projectId}/documents`, {
    method: "POST",
    body: {
      file_name: input.fileName,
      size: input.size,
      mime_type: input.mimeType,
      folder_id: input.folderId,
      name: input.name,
      category: input.category,
    },
  });
  return { document: toDocument(body.document), uploadUrl: body.upload_url };
}
