import { apiFetch } from "@/lib/api-client";
import type { ProjectDocument } from "../types";
import { toDocument, type DocumentResponse } from "./document-response";

/** POST /documents/{id}/complete — the file reached storage; list it. */
export async function completeDocumentUpload(
  id: number,
): Promise<ProjectDocument> {
  return toDocument(
    await apiFetch<DocumentResponse>(`/documents/${id}/complete`, {
      method: "POST",
    }),
  );
}
