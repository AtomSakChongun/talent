import { ApiError } from "@/lib/api-error";
import type { ActionFailure, ActionResult } from "@/types/action-result";

/** Turn a failed API call into something a person can act on. */
export function toFailure(error: unknown, failedTo: string): ActionFailure {
  if (!(error instanceof ApiError)) {
    return {
      ok: false,
      status: null,
      message: "Can’t reach the server. Try again shortly.",
    };
  }
  const { status, detail, fields } = error;
  const message = () => {
    if (status === 401) return "Your session expired. Sign in again.";
    if (status === 403)
      return "You don’t have permission to do this. If your role changed, sign in again.";
    if (status === 404)
      return "This no longer exists. Here’s the latest from the server.";
    if (!detail) return `Couldn’t ${failedTo}. Try again.`;
    return `Couldn’t ${failedTo}: ${detail}`;
  };
  return { ok: false, status, message: message(), fields };
}

export async function runAction<T>(
  call: () => Promise<T>,
  failedTo: string,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, value: await call() };
  } catch (error) {
    return toFailure(error, failedTo);
  }
}

/** Someone else changed the data first, so ours needs reloading. */
export function isStale(failure: ActionFailure) {
  return failure.status === 404 || failure.status === 409;
}
