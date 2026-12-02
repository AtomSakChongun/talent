"use server";

import { ApiError } from "@/lib/api-client";
import type { Translate } from "@/lib/i18n";
import { getLocale, getTranslator } from "@/lib/locale";
import type { SkillLevel } from "@/types/models";
import { deleteSkill } from "../api/delete-skill";
import { getProficiencies } from "../api/get-proficiencies";
import { updateSkill } from "../api/update-skill";

/** One saved skill's edits from the Manage skills draft. */
export type SkillChange =
  | {
      kind: "update";
      matrixId: number;
      name: string;
      level?: SkillLevel;
      verified?: boolean;
    }
  | { kind: "remove"; matrixId: number; name: string };

export type SaveSkillsResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      /** Some changes saved before one failed. */ partial: boolean;
    };

// The backend says "skill not found" when the skill itself is gone. A 404
// without that is the route missing: the server is running older code.
function isSkillGone(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    /skill not found/i.test(error.detail ?? "")
  );
}

function reason(error: unknown, t: Translate) {
  if (!(error instanceof ApiError)) return t("err.offline");
  if (error.status === 401) return t("err.expired");
  if (error.status === 403) return t("skills.err.noPermission");
  if (error.status === 404)
    return isSkillGone(error)
      ? t("skills.err.removed")
      : t("skills.err.unsupported");
  return error.detail ?? t("skills.err.status", { status: error.status });
}

// Saves each change with its own call (PUT or DELETE /skillmatrix/{id}).
// One refusal doesn't stop the rest; the message lists what didn't save.
export async function saveSkillChangesAction(
  changes: SkillChange[],
): Promise<SaveSkillsResult> {
  if (changes.length === 0) return { ok: true };
  const t = await getTranslator();
  const locale = await getLocale();

  // The draft holds level names; the backend wants proficiency ids.
  const needsLevels = changes.some((c) => c.kind === "update" && c.level);
  const proficiencies = needsLevels ? await getProficiencies() : [];
  if (proficiencies === null) {
    return {
      ok: false,
      message: t("skills.err.loadLevels"),
      partial: false,
    };
  }

  // Failures grouped by reason, so four skills failing for one cause read
  // as one sentence instead of four.
  const failed = new Map<string, string[]>();
  const fail = (name: string, why: string) =>
    failed.set(why, [...(failed.get(why) ?? []), name]);
  for (const change of changes) {
    try {
      if (change.kind === "remove") {
        try {
          await deleteSkill(change.matrixId);
        } catch (error) {
          // Already gone is what removing it wanted.
          if (!isSkillGone(error)) throw error;
        }
        continue;
      }
      const body: { proficiency_id?: number; is_verified?: boolean } = {};
      if (change.level) {
        const id = proficiencies.find((p) => p.value === change.level)?.id;
        if (id === undefined) {
          fail(
            change.name,
            t("skills.err.levelMissing", { level: change.level }),
          );
          continue;
        }
        body.proficiency_id = id;
      }
      if (change.verified !== undefined) body.is_verified = change.verified;
      await updateSkill(change.matrixId, body);
    } catch (error) {
      fail(change.name, reason(error, t));
    }
  }

  if (failed.size === 0) return { ok: true };
  const count = [...failed.values()].flat().length;
  const reasons = [...failed]
    .map(
      ([why, names]) =>
        // "React, AWS and Firebase" / "React, AWS และ Firebase"
        `${new Intl.ListFormat(locale, { type: "conjunction" }).format(names)}: ${why}`,
    )
    .join(" ");
  return {
    ok: false,
    message: t(
      count === 1 ? "skills.err.notSaved.one" : "skills.err.notSaved.other",
      { count, reasons },
    ),
    partial: count < changes.length,
  };
}
