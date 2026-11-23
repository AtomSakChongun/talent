"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { SkillLevel } from "@/types/models";

// Proficiency as a meter you click: one segment per level, filled up to the
// chosen one. It behaves as a radio group, so arrow keys move the level and
// only the chosen segment sits in the tab order.
//
// `pending` marks a raise that isn't approved yet: segments up to `from` are
// solid, the ones up to `to` are hatched, and the name reads "from → to".
// `max` caps what a click can set (an employee lowers a level here but asks
// for a raise through a request); segments above it can't be chosen.
export function LevelPicker({
  label,
  levels,
  value,
  onChange,
  pending,
  disabled = false,
  disabledReason,
  max,
  maxReason,
}: {
  /** Accessible name, e.g. "React proficiency". */
  label: string;
  /** Lowest first. */
  levels: SkillLevel[];
  value: SkillLevel;
  onChange: (level: SkillLevel) => void;
  pending?: { from: SkillLevel; to: SkillLevel };
  disabled?: boolean;
  /** Shown as a tooltip while disabled. */
  disabledReason?: string;
  /** The highest level a click may set. */
  max?: SkillLevel;
  /** Tooltip on the segments above `max`. */
  maxReason?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [preview, setPreview] = useState<number | null>(null);
  const selected = Math.max(0, levels.indexOf(value));
  const limit =
    max && levels.includes(max) ? levels.indexOf(max) : levels.length - 1;
  const hovering = preview !== null && !disabled;
  const solidUpTo = hovering
    ? preview
    : pending
      ? levels.indexOf(pending.from)
      : selected;
  const hatchedUpTo = !hovering && pending ? levels.indexOf(pending.to) : -1;

  function choose(index: number) {
    if (disabled || index > limit) return;
    onChange(levels[index]);
    refs.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = limit;
    const moves: Record<string, number> = {
      ArrowRight: Math.min(last, selected + 1),
      ArrowUp: Math.min(last, selected + 1),
      ArrowLeft: Math.max(0, selected - 1),
      ArrowDown: Math.max(0, selected - 1),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      choose(moves[event.key]);
    }
  }

  return (
    <div
      className={`level-picker ${disabled ? "disabled" : ""}`}
      title={disabled ? disabledReason : undefined}
    >
      <div
        className="level-picker-track"
        role="radiogroup"
        aria-label={label}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        onMouseLeave={() => setPreview(null)}
      >
        {levels.map((level, index) => {
          const state =
            index <= solidUpTo
              ? "filled"
              : index <= hatchedUpTo
                ? "pending"
                : "";
          return (
            <button
              key={level}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={index === selected}
              aria-label={level}
              title={disabled ? undefined : index > limit ? maxReason : level}
              tabIndex={index === selected ? 0 : -1}
              disabled={disabled}
              aria-disabled={!disabled && index > limit ? true : undefined}
              className={`level-segment ${state} ${
                hovering && index <= (preview ?? -1) ? "preview" : ""
              }`}
              onMouseEnter={() => index <= limit && setPreview(index)}
              onClick={() => choose(index)}
            >
              <i />
            </button>
          );
        })}
      </div>
      <span className="level-picker-name" aria-hidden="true">
        {preview !== null && !disabled ? (
          levels[preview]
        ) : pending ? (
          <>
            {pending.from}
            <span className="level-picker-arrow">→</span>
            <b>{pending.to}</b>
          </>
        ) : (
          levels[selected]
        )}
      </span>
    </div>
  );
}
