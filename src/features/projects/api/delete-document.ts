import { apiFetch } from "@/lib/api-client";

/** DELETE /documents/{id} — the row and the stored file. */
export async function deleteDocument(id: number): Promise<null> {
  await apiFetch<void>(`/documents/${id}`, { method: "DELETE" });
  return null;
}
