import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE } from "@/config/auth";
import { ApiError, parseErrorBody } from "./api-error";

export { ApiError };

// Server-only client for the backend API. Every feature `api/` file calls
// the backend through here instead of using fetch directly.

export const API_BASE_URL = (
  process.env.API_BASE_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

async function readError(response: Response) {
  try {
    return parseErrorBody(await response.json());
  } catch {
    // Not JSON; the status alone will have to do.
    return {};
  }
}

/** "?a=1&b=2" from the filters that are set, or "". */
export function toQuery(
  filters: Record<string, string | number | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.size ? `?${query}` : "";
}

type ApiRequestInit = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Send the signed-in user's access token. Defaults to true. */
  auth?: boolean;
};

export async function apiFetch<T>(
  path: string,
  { body, auth = true, headers, ...init }: ApiRequestInit = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (body !== undefined)
    requestHeaders.set("Content-Type", "application/json");

  if (auth) {
    const token = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `${init.method ?? "GET"} ${path} failed`,
      await readError(response),
    );
  }
  // 204 No Content (e.g. a DELETE) has no body to parse.
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
