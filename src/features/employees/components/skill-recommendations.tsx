"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/stores/locale-store";
import type { ActionResult } from "@/types/action-result";
import { inDemandSkillsAction } from "../actions/in-demand";
import type { InDemandSkill } from "../api/get-in-demand-skills";

// Skills open projects ask for and this person doesn't have yet, as the
// backend ranks them (fewest holders in the company first).
export function SkillRecommendations({
  employeeId,
  refreshKey,
  onAdd,
}: {
  employeeId: number;
  /** Changes after a skill is added, to load the list again. */
  refreshKey: number;
  /** Opens the add-skill form with this name filled in. */
  onAdd: (name: string) => void;
}) {
  const { t } = useLocale();
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${employeeId}:${refreshKey}:${attempt}`;
  // Tagged with the request it answers, so a newer request reads as loading.
  const [loaded, setLoaded] = useState<{
    key: string;
    result: ActionResult<InDemandSkill[]>;
  } | null>(null);

  useEffect(() => {
    let current = true;
    inDemandSkillsAction(employeeId)
      .catch((): ActionResult<InDemandSkill[]> => ({
        ok: false,
        status: null,
        message: t("err.offline"),
      }))
      .then((result) => {
        if (current) setLoaded({ key: requestKey, result });
      });
    return () => {
      current = false;
    };
    // t changes with the language only; the request doesn't depend on it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId, requestKey]);

  const result = loaded?.key === requestKey ? loaded.result : null;

  return (
    <aside className="card skill-guidance" aria-busy={!result}>
      <h2>{t("demand.title")}</h2>
      <p>{t("demand.lede")}</p>
      {!result ? (
        <div className="skeleton-lines" aria-label={t("common.loading")}>
          {[0, 1, 2].map((row) => (
            <span key={row} className="skeleton" style={{ height: 36 }} />
          ))}
        </div>
      ) : !result.ok ? (
        <div role="alert">
          <p className="field-error">{result.message}</p>
          <button
            type="button"
            className="button secondary"
            onClick={() => setAttempt((count) => count + 1)}
          >
            {t("common.tryAgain")}
          </button>
        </div>
      ) : result.value.length ? (
        result.value.map((skill) => (
          <div className="recommended-skill" key={skill.name}>
            <div>
              <strong>{skill.name}</strong>
              <span>
                {t(
                  skill.projectCount === 1
                    ? "demand.open.one"
                    : "demand.open.other",
                  { count: skill.projectCount },
                )}
              </span>
              <span>
                {skill.holderCount === 0
                  ? t("demand.nobody")
                  : t("demand.holders", { count: skill.holderCount })}
              </span>
            </div>
            <button
              type="button"
              className="button secondary"
              aria-label={t("common.addName", { name: skill.name })}
              onClick={() => onAdd(skill.name)}
            >
              <Icon name="plus" size={14} />
              {t("common.add")}
            </button>
          </div>
        ))
      ) : (
        <p className="team-empty">{t("demand.empty")}</p>
      )}
    </aside>
  );
}
