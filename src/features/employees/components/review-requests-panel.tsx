"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { SkillRequest } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { useLocale } from "@/stores/locale-store";

// What this person asked for, shown to the lead or manager who answers.
// Tick one or several and approve or decline them together.
export function ReviewRequestsPanel({
  personName,
  requests,
  onAnswer,
}: {
  personName: string;
  requests: SkillRequest[];
  /** Resolves with an error message, or null once all were answered. */
  onAnswer: (ids: number[], approve: boolean) => Promise<string | null>;
}) {
  const { t, locale } = useLocale();
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState<"approve" | "decline" | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Answered requests drop out of the list, so keep only ids still shown.
  const selected = requests.filter((request) => picked.has(request.id));
  const allPicked = selected.length === requests.length;

  function toggle(id: number, on: boolean) {
    setPicked((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
    setError(null);
  }

  async function answer(approve: boolean) {
    if (busy || !selected.length) return;
    setBusy(approve ? "approve" : "decline");
    const failed = await onAnswer(
      selected.map((request) => request.id),
      approve,
    );
    setBusy(null);
    setError(failed);
    if (!failed) setPicked(new Set());
  }

  return (
    <section
      className="add-skill-panel level-requests review"
      aria-labelledby="review-requests-heading"
    >
      <div className="add-skill-title">
        <div>
          <h3 id="review-requests-heading">
            <Icon name="clock" size={15} />
            {t(
              requests.length === 1 ? "review.title.one" : "review.title.other",
              { count: requests.length, name: personName },
            )}
          </h3>
          <p>{t("review.lede")}</p>
        </div>
      </div>

      <div
        className="level-requests-table"
        role="group"
        aria-label={t("review.group")}
      >
        <label className="level-requests-head">
          <input
            type="checkbox"
            checked={allPicked}
            ref={(node) => {
              if (node) node.indeterminate = selected.length > 0 && !allPicked;
            }}
            onChange={(event) =>
              setPicked(
                event.target.checked
                  ? new Set(requests.map((request) => request.id))
                  : new Set(),
              )
            }
          />
          <span>{t("common.skill")}</span>
          <span>{t("review.change")}</span>
          <span>{t("review.asked")}</span>
        </label>
        <ul>
          {requests.map((request) => {
            const id = `review-${request.id}`;
            const on = picked.has(request.id);
            return (
              <li key={request.id} className={on ? "picked" : undefined}>
                <input
                  id={id}
                  type="checkbox"
                  checked={on}
                  onChange={(event) => toggle(request.id, event.target.checked)}
                />
                <label htmlFor={id} className="level-requests-skill">
                  <strong>{request.skill}</strong>
                </label>
                <span className="level-requests-change">
                  {request.from}
                  <span className="level-picker-arrow">→</span>
                  <b>{request.to}</b>
                </span>
                <span className="level-requests-now">
                  {formatDate(request.requestedAt, locale)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="level-requests-footer">
        <span role="status">
          {selected.length
            ? t("review.selected", { count: selected.length })
            : t("review.tick")}
        </span>
        <div className="skill-request-actions">
          <button
            type="button"
            className="button secondary"
            disabled={!selected.length || busy !== null}
            aria-busy={busy === "decline"}
            onClick={() => answer(false)}
          >
            {t("common.decline")}
          </button>
          <button
            type="button"
            className="button ink"
            disabled={!selected.length || busy !== null}
            aria-busy={busy === "approve"}
            onClick={() => answer(true)}
          >
            <Icon name="check" size={14} />
            {selected.length > 1
              ? t("common.approveCount", { count: selected.length })
              : t("common.approve")}
          </button>
        </div>
      </div>
      {error && (
        <p className="field-error add-skill-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
