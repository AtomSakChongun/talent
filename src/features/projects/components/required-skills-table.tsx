"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { SkillNameInput, type SkillOption } from "./skill-name-input";
import { useLocale } from "@/stores/locale-store";

export type SkillRow = { id: number; name: string };

const keyOf = (name: string) => name.trim().toLowerCase();

export const skillInputId = (formId: string, rowId: number) =>
  `${formId}-skill-${rowId}`;

/** Index of the earlier row asking for the same skill, or -1. */
export function repeatOf(rows: SkillRow[], index: number) {
  const key = keyOf(rows[index].name);
  const first = rows.findIndex((row) => keyOf(row.name) === key);
  return key !== "" && first < index ? first : -1;
}

// Required skills as an editable table. Enter settles a row and moves on to
// the next one; a pasted list fills one row per skill.
export function RequiredSkillsTable({
  formId,
  rows,
  onChange,
  options,
  error,
  labelledBy,
}: {
  /** Prefix that keeps ids unique to the form. */
  formId: string;
  rows: SkillRow[];
  onChange: (rows: SkillRow[]) => void;
  /** Known skills, most common first. */
  options: SkillOption[];
  error?: string;
  /** Id of the visible "Required skills" label. */
  labelledBy: string;
}) {
  const { t } = useLocale();
  const errorId = `${formId}-skills-error`;
  // The row added last takes focus as it appears.
  const [focusId, setFocusId] = useState<number | null>(null);
  const inputs = useRef(new Map<number, HTMLInputElement>());

  const named = rows.filter(
    (row, index) => row.name.trim() && repeatOf(rows, index) < 0,
  );

  // Moves to the first row still waiting for a skill, adding one if needed.
  function goToEmpty(current: SkillRow[]) {
    const empty = current.find((row) => !row.name.trim());
    if (empty) {
      if (current !== rows) onChange(current);
      const input = inputs.current.get(empty.id);
      if (input) input.focus();
      else setFocusId(empty.id);
      return;
    }
    const id = Math.max(0, ...current.map((row) => row.id)) + 1;
    setFocusId(id);
    onChange([...current, { id, name: "" }]);
  }

  function rename(id: number, name: string) {
    return rows.map((row) => (row.id === id ? { ...row, name } : row));
  }

  // The table always keeps one row to type in, so the last one only clears.
  function remove(index: number, focusIndex: number) {
    if (rows.length === 1) {
      onChange([{ ...rows[0], name: "" }]);
      inputs.current.get(rows[0].id)?.focus();
      return;
    }
    const rest = rows.filter((_, i) => i !== index);
    onChange(rest);
    const next = rest[Math.min(Math.max(0, focusIndex), rest.length - 1)];
    inputs.current.get(next.id)?.focus();
  }

  function pasteList(names: string[]) {
    const filled = rows.filter((row) => row.name.trim());
    const seen = new Set(filled.map((row) => keyOf(row.name)));
    const fresh = names.filter((name) => {
      const isNew = !seen.has(keyOf(name));
      seen.add(keyOf(name));
      return isNew;
    });
    const firstId = Math.max(...rows.map((row) => row.id)) + 1;
    goToEmpty([
      ...filled,
      ...fresh.map((name, index) => ({
        id: firstId + index,
        name:
          options.find((option) => keyOf(option.name) === keyOf(name))?.name ??
          name,
      })),
      { id: firstId + fresh.length, name: "" },
    ]);
  }

  return (
    <>
      <div
        className={`required-skills ${error ? "invalid" : ""}`}
        role="group"
        aria-labelledby={labelledBy}
      >
        <table aria-labelledby={labelledBy}>
          <thead>
            <tr>
              <th scope="col" className="skill-number">
                #
              </th>
              <th scope="col">{t("common.skill")}</th>
              <th scope="col" className="skill-remove">
                <span className="sr-only">{t("common.remove")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const name = row.name.trim();
              const repeat = repeatOf(rows, index);
              const noteId = `${formId}-skill-note-${row.id}`;
              const taken = new Set(
                rows
                  .filter((other) => other.id !== row.id)
                  .map((other) => keyOf(other.name)),
              );
              return (
                <tr key={row.id}>
                  <td className="skill-number">{index + 1}</td>
                  <td className="skill-cell">
                    <SkillNameInput
                      id={skillInputId(formId, row.id)}
                      ref={(node) => {
                        if (node) inputs.current.set(row.id, node);
                        else inputs.current.delete(row.id);
                      }}
                      autoFocus={row.id === focusId}
                      value={row.name}
                      options={options.filter(
                        (option) => !taken.has(keyOf(option.name)),
                      )}
                      onChange={(next) => {
                        if (next !== row.name) onChange(rename(row.id, next));
                      }}
                      onCommit={(next) => goToEmpty(rename(row.id, next))}
                      onEmptyBackspace={() => remove(index, index - 1)}
                      onPasteList={pasteList}
                      label={t("skillTable.row", { index: index + 1 })}
                      invalid={repeat >= 0 || (Boolean(error) && !named.length)}
                      describedBy={
                        [repeat >= 0 && noteId, error && errorId]
                          .filter(Boolean)
                          .join(" ") || undefined
                      }
                    />
                    {repeat >= 0 && (
                      <span className="skill-repeated" id={noteId}>
                        {t("skillTable.sameAs", { row: repeat + 1 })}
                      </span>
                    )}
                  </td>
                  <td className="skill-remove">
                    {(rows.length > 1 || name) && (
                      <button
                        type="button"
                        className="managed-skill-remove"
                        aria-label={
                          name
                            ? t("common.removeName", { name })
                            : t("skillTable.removeRow", { index: index + 1 })
                        }
                        onClick={() => remove(index, index)}
                      >
                        <Icon name="close" size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="required-skills-foot">
          <button
            type="button"
            className="required-skills-add"
            onClick={() => goToEmpty(rows)}
          >
            <Icon name="plus" size={15} />
            {t("skills.add")}
          </button>
          <p aria-live="polite">
            {named.length > 0 &&
              t(
                named.length === 1
                  ? "skillTable.count.one"
                  : "skillTable.count.other",
                { count: named.length },
              )}
          </p>
        </div>
      </div>
      {error ? (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : (
        <p className="field-hint">{t("skillTable.hint")}</p>
      )}
    </>
  );
}
