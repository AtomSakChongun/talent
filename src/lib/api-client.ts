import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE } from "@/config/auth";

// Server-only client for the backend API. Every feature `api/` file calls
// the backend through here instead of using fetch directly.

export const API_BASE_URL = (
  process.env.API_BASE_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** The backend's own explanation, when it sent one. */
    public detail?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Pull a readable reason out of an error body: { detail: "..." },
// FastAPI-style { detail: [{ msg }] }, or { message: "..." }.
async function readDetail(response: Response): Promise<string | undefined> {
  try {
    const body = (await response.json()) as {
      detail?: unknown;
      message?: unknown;
    };
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) {
      const first = body.detail[0] as { msg?: unknown } | undefined;
      if (typeof first?.msg === "string") return first.msg;
    }
    if (typeof body.message === "string") return body.message;
  } catch {
    // Not JSON; the status alone will have to do.
  }
  return undefined;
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
      await readDetail(response),
    );
  }
  return (await response.json()) as T;
}
