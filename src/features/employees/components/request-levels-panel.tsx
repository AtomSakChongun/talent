"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { SkillLevel, SkillRequest } from "@/types/models";
import { formatDate } from "@/utils/format-date";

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
          <h3 id="level-requests-heading">Request a higher level</h3>
        </div>
        <button
          type="button"
          className="panel-close"
          onClick={onClose}
          aria-label="Close level requests"
        >
          <Icon name="close" />
        </button>
      </div>

      {raisable.length ? (
        <div
          className="level-requests-table"
          role="group"
          aria-label="Skills to raise"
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
            <span>Skill</span>
            <span>Now</span>
            <span>Raise to</span>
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
                    <small>{skill.category || "No category"}</small>
                  </label>
                  <span className="level-requests-now">{skill.level}</span>
                  {/* Only two or three higher levels, so they sit in the
                      row as choices instead of behind a dropdown. */}
                  <div
                    className="level-choice"
                    role="radiogroup"
                    aria-label={`Raise ${skill.name} to`}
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
          {skills.length
            ? "Every skill is either at the top level or already waiting for an answer."
            : "Add a skill first, then you can ask for a higher level."}
        </p>
      )}
      {atTop > 0 && raisable.length > 0 && (
        <p className="level-requests-note">
          {atTop} {atTop === 1 ? "skill is" : "skills are"} already at {top} and
          not listed.
        </p>
      )}

      {raisable.length > 0 && (
        <div className="level-requests-footer">
          <span role="status">
            {picked.size
              ? `${picked.size} ${picked.size === 1 ? "skill" : "skills"} selected`
              : "Nothing selected"}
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
              ? "Sending…"
              : picked.size > 1
                ? `Send ${picked.size} requests`
                : "Send request"}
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
          <h4>Waiting for {reviewerLabel}</h4>
          <ul>
            {pending.map((request) => (
              <li key={request.id}>
                <Icon name="clock" size={14} />
                <span>
                  <strong>{request.skill}</strong> {request.from}
                  <span className="level-picker-arrow">→</span>
                  <b>{request.to}</b>
                  <small>
                    {" "}
                    · sent {formatDate(request.requestedAt.slice(0, 10))}
                  </small>
                </span>
                <button
                  type="button"
                  className="button secondary"
                  disabled={cancelling !== null}
                  aria-busy={cancelling === request.id}
                  onClick={() => cancel(request.id)}
                >
                  Cancel
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
