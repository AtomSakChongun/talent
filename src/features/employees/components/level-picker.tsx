"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { SkillLevel } from "@/types/models";

// Proficiency as a meter you click: one segment per level, filled up to the
// chosen one. It behaves as a radio group, so arrow keys move the level and
// only the chosen segment sits in the tab order.
export function LevelPicker({
  label,
  levels,
  value,
  onChange,
}: {
  /** Accessible name, e.g. "React proficiency". */
  label: string;
  /** Lowest first. */
  levels: SkillLevel[];
  value: SkillLevel;
  onChange: (level: SkillLevel) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [preview, setPreview] = useState<number | null>(null);
  const selected = Math.max(0, levels.indexOf(value));
  const shown = preview ?? selected;

  function choose(index: number) {
    onChange(levels[index]);
    refs.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = levels.length - 1;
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
    <div className="level-picker">
      <div
        className="level-picker-track"
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKeyDown}
        onMouseLeave={() => setPreview(null)}
      >
        {levels.map((level, index) => (
          <button
            key={level}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={index === selected}
            aria-label={level}
            title={level}
            tabIndex={index === selected ? 0 : -1}
            className={`level-segment ${index <= shown ? "filled" : ""} ${
              preview !== null && index <= preview ? "preview" : ""
            }`}
            onMouseEnter={() => setPreview(index)}
            onClick={() => choose(index)}
          >
            <i />
          </button>
        ))}
      </div>
      <span className="level-picker-name" aria-hidden="true">
        {levels[shown]}
      </span>
    </div>
  );
}
