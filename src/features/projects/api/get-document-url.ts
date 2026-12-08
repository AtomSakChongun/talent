import { apiFetch } from "@/lib/api-client";

/**
 * GET /documents/{id}/url — a signed URL that expires in minutes, so ask for
 * a fresh one each time. `download` makes it save under the original name.
 */
export async function getDocumentUrl(
  id: number,
  download: boolean,
): Promise<string> {
  const body = await apiFetch<{ url: string }>(
    `/documents/${id}/url?download=${download}`,
  );
  return body.url;
}
