import { apiFetch } from "@/lib/api-client";
import type { DocumentChange, ProjectDocument } from "../types";
import {
  toDocument,
  toDocumentPatch,
  type DocumentResponse,
} from "./document-response";

/** PATCH /documents/{id} — rename, retype or move. */
export async function updateDocument(
  id: number,
  change: DocumentChange,
): Promise<ProjectDocument> {
  return toDocument(
    await apiFetch<DocumentResponse>(`/documents/${id}`, {
      method: "PATCH",
      body: toDocumentPatch(change),
    }),
  );
}
