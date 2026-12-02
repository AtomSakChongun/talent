import type { MessageKey } from "@/lib/i18n";
import { getTranslator } from "@/lib/locale";
import type { ActionResult } from "@/types/action-result";
import { toFailure } from "./action-failure";

/** Run a server action's API call; a failure says what to do, in the visitor's language. */
export async function runAction<T>(
  call: () => Promise<T>,
  failedTo: MessageKey,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, value: await call() };
  } catch (error) {
    return toFailure(error, failedTo, await getTranslator());
  }
}
