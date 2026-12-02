"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { SkillLevel, SkillRequest } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { useLocale } from "@/stores/locale-store";

type SavedSkill = { name: string; category: string; level: SkillLevel };

// An employee asks for higher levels here, several skills at once. Each
// ticked skill becomes one request to the team lead; the level on the
// profile stays as it is until the request is approved.
export function RequestLevelsPanel({
  skills,
  levels,
  pending,
  reviewerLabel,
  onSend,
  onCancel,
  onClose,
}: {
  /** Skills as saved, so "from" is the level everyone sees. */
  skills: SavedSkill[];
  /** Proficiency choices, lowest first. */
  levels: SkillLevel[];
  /** This person's requests still waiting for an answer. */
  pending: SkillRequest[];
  reviewerLabel: string;
  /** Resolves with an error message, or null once everything was sent. */
  onSend: (
    items: { skill: string; to: SkillLevel }[],
  ) => Promise<string | null>;
  onCancel: (id: number) => Promise<void>;
  onClose: () => void;
}) {
  const { t, locale } = useLocale();
  const waiting = new Set(pending.map((request) => request.skill));
  const top = levels[levels.length - 1];
  const raisable = skills.filter(
    (skill) => !waiting.has(skill.name) && skill.level !== top,
  );
  const atTop = skills.filter(
    (skill) => !waiting.has(skill.name) && skill.level === top,
  ).length;
  // The level each skill would be raised to; ticked ones are sent.
  const [targets, setTargets] = useState<Record<string, SkillLevel>>({});
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [cancelling, setCancelling] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const higherThan = (level: SkillLevel) =>
    levels.slice(levels.indexOf(level) + 1);
  const targetOf = (skill: SavedSkill) =>
    targets[skill.name] ?? higherThan(skill.level)[0];
  const allPicked = raisable.length > 0 && picked.size === raisable.length;

  function toggle(name: string, on: boolean) {
    setPicked((current) => {
      const next = new Set(current);
      if (on) next.add(name);
      else next.delete(name);
      return next;
    });
    setError(null);
  }

  async function send() {
    if (sending || !picked.size) return;
    setSending(true);
    const failed = await onSend(
      raisable
        .filter((skill) => picked.has(skill.name))
        .map((skill) => ({ skill: skill.name, to: targetOf(skill) })),
    );
    setSending(false);
    setError(failed);
    if (!failed) setPicked(new Set());
  }

  async function cancel(id: number) {
    setCancelling(id);
    await onCancel(id);
    setCancelling(null);
  }

  return (
    <section
      className="add-skill-panel level-requests"
      aria-labelledby="level-requests-heading"
    >
      <div className="add-skill-title">
        <div>
          <h3 id="level-requests-heading">{t("request.title")}</h3>
        </div>
        <button
          type="button"
          className="panel-close"
          onClick={onClose}
          aria-label={t("request.close")}
        >
          <Icon name="close" />
        </button>
      </div>

      {raisable.length ? (
        <div
          className="level-requests-table"
          role="group"
          aria-label={t("request.group")}
        >
          <label className="level-requests-head">
            <input
              type="checkbox"
              checked={allPicked}
              ref={(node) => {
                if (node) node.indeterminate = picked.size > 0 && !allPicked;
              }}
              onChange={(event) =>
                setPicked(
                  event.target.checked
                    ? new Set(raisable.map((skill) => skill.name))
                    : new Set(),
                )
              }
            />
            <span>{t("common.skill")}</span>
            <span>{t("request.now")}</span>
            <span>{t("request.raiseTo")}</span>
          </label>
          <ul>
            {raisable.map((skill) => {
              const id = `raise-${skill.name.replace(/\W+/g, "-")}`;
              const on = picked.has(skill.name);
              return (
                <li key={skill.name} className={on ? "picked" : undefined}>
                  <input
                    id={id}
                    type="checkbox"
                    checked={on}
                    onChange={(event) =>
                      toggle(skill.name, event.target.checked)
                    }
                  />
                  <label htmlFor={id} className="level-requests-skill">
                    <strong>{skill.name}</strong>
                    <small>{skill.category || t("skillCard.noCategory")}</small>
                  </label>
                  <span className="level-requests-now">{skill.level}</span>
                  {/* Only two or three higher levels, so they sit in the
                      row as choices instead of behind a dropdown. */}
                  <div
                    className="level-choice"
                    role="radiogroup"
                    aria-label={t("request.raiseName", { name: skill.name })}
                  >
                    {higherThan(skill.level).map((level) => {
                      const chosen = targetOf(skill) === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          role="radio"
                          aria-checked={chosen}
                          className={chosen && on ? "chosen" : undefined}
                          onClick={() => {
                            setTargets((current) => ({
                              ...current,
                              [skill.name]: level,
                            }));
                            toggle(skill.name, true);
                          }}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="level-requests-empty">
          {skills.length ? t("request.allDone") : t("request.addFirst")}
        </p>
      )}
      {atTop > 0 && raisable.length > 0 && (
        <p className="level-requests-note">
          {t(atTop === 1 ? "request.atTop.one" : "request.atTop.other", {
            count: atTop,
            level: top,
          })}
        </p>
      )}

      {raisable.length > 0 && (
        <div className="level-requests-footer">
          <span role="status">
            {picked.size
              ? t(
                  picked.size === 1
                    ? "request.selected.one"
                    : "request.selected.other",
                  { count: picked.size },
                )
              : t("request.nothing")}
          </span>
          <button
            type="button"
            className="button ink"
            disabled={!picked.size || sending}
            aria-busy={sending}
            onClick={send}
          >
            <Icon name="arrow" size={14} />
            {sending
              ? t("common.sending")
              : picked.size > 1
                ? t("request.sendMany", { count: picked.size })
                : t("request.send")}
          </button>
        </div>
      )}
      {error && (
        <p className="field-error add-skill-error" role="alert">
          {error}
        </p>
      )}

      {pending.length > 0 && (
        <div className="level-requests-waiting">
          <h4>{t("request.waitingFor", { reviewer: reviewerLabel })}</h4>
          <ul>
            {pending.map((request) => (
              <li key={request.id}>
                <Icon name="clock" size={14} />
                <span>
                  <strong>{request.skill}</strong> {request.from}
                  <span className="level-picker-arrow">→</span>
                  <b>{request.to}</b>
                  <small>
                    {" · "}
                    {t("request.sent", {
                      date: formatDate(request.requestedAt, locale),
                    })}
                  </small>
                </span>
                <button
                  type="button"
                  className="button secondary"
                  disabled={cancelling !== null}
                  aria-busy={cancelling === request.id}
                  onClick={() => cancel(request.id)}
                >
                  {t("common.cancel")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
