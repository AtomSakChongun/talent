import { translate, type Translate } from "@/lib/i18n";
import type { ActionFailure } from "@/types/action-result";

/**
 * Why requests weren't sent, naming people instead of positions or ids.
 * `people` are in the order the invites were sent.
 */
export function inviteFailureText(
  failure: ActionFailure,
  people: { id: number; name: string }[],
  t: Translate = (key, params) => translate("en", key, params),
): string {
  const problems = Object.entries(failure.fields ?? {}).map(([key, text]) => {
    const index = /^invites\[(\d+)\]/.exec(key)?.[1];
    const person = index === undefined ? undefined : people[Number(index)];
    return person ? `${person.name}: ${text}` : text;
  });
  if (problems.length)
    return t("staffing.noOneInvited", { problems: problems.join("; ") });
  // A conflict names the person by id: "user_id 5: ...".
  return failure.message.replace(/user_id (\d+)/, (match, id) => {
    return people.find((person) => person.id === Number(id))?.name ?? match;
  });
}
