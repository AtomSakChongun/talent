import { ApiError } from "@/lib/api-error";
import type { MessageKey, Translate } from "@/lib/i18n";
import type { ActionFailure } from "@/types/action-result";

/** Turn a failed API call into something a person can act on. */
export function toFailure(
  error: unknown,
  failedTo: MessageKey,
  t: Translate,
): ActionFailure {
  if (!(error instanceof ApiError)) {
    return { ok: false, status: null, message: t("err.offline") };
  }
  const { status, detail, fields } = error;
  const message = () => {
    if (status === 401) return t("err.expired");
    if (status === 403) return t("err.forbidden");
    if (status === 404) return t("err.gone");
    const action = t(failedTo);
    if (!detail) return t("err.failed", { action });
    return t("err.failedDetail", { action, detail });
  };
  return { ok: false, status, message: message(), fields };
}

/** Someone else changed the data first, so ours needs reloading. */
export function isStale(failure: ActionFailure) {
  return failure.status === 404 || failure.status === 409;
}
