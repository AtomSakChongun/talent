"use client";

import { useId, useRef, useState, type ClipboardEvent, type Ref } from "react";
import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/stores/locale-store";

export type SkillOption = { name: string; people: number };

const MAX_SUGGESTIONS = 8;

// A text field that suggests skills people already have. Unlike Combobox,
// what's typed is the value, so a skill nobody lists yet can be asked for too.
export function SkillNameInput({
  id,
  ref,
  value,
  options,
  onChange,
  onCommit,
  onEmptyBackspace,
  onPasteList,
  autoFocus,
  label,
  invalid,
  describedBy,
}: {
  id: string;
  ref: Ref<HTMLInputElement>;
  value: string;
  /** Skills to suggest, best first. */
  options: SkillOption[];
  onChange: (name: string) => void;
  /** Enter, or a suggestion was picked: the skill is settled. */
  onCommit: (name: string) => void;
  onEmptyBackspace: () => void;
  /** Several skills were pasted at once. */
  onPasteList: (names: string[]) => void;
  autoFocus: boolean;
  label: string;
  invalid: boolean;
  describedBy?: string;
}) {
  const { t } = useLocale();
  const peopleLabel = (count: number) =>
    count === 0
      ? t("skillInput.noOne")
      : t(count === 1 ? "common.people.one" : "common.people.other", { count });
  const listId = `${useId()}-list`;
  const listRef = useRef<HTMLUListElement>(null);
  // Set once the row is settled, so the blur that follows as focus moves on
  // doesn't put back what was typed.
  const settled = useRef(false);
  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  // Null until the arrow keys or pointer move the highlight.
  const [moved, setMoved] = useState<number | null>(null);

  const typed = value.trim();
  const term = typed.toLowerCase();
  const startsWith = (option: SkillOption) =>
    option.name.toLowerCase().startsWith(term);
  const matches = options
    .filter((option) => option.name.toLowerCase().includes(term))
    .sort((a, b) => Number(startsWith(b)) - Number(startsWith(a)));
  const exact = matches.find((option) => option.name.toLowerCase() === term);
  const listed = matches.slice(0, MAX_SUGGESTIONS);
  if (exact && !listed.includes(exact)) listed[listed.length - 1] = exact;
  const items = [
    ...listed.map((option) => ({ ...option, custom: false })),
    ...(term && !exact ? [{ name: typed, people: 0, custom: true }] : []),
  ];
  const showList = open && items.length > 0;
  // Nothing is highlighted before typing. After that it's the exact skill, or
  // one that starts the same way, or else the typed text itself.
  const suggested = !term
    ? -1
    : exact
      ? listed.indexOf(exact)
      : listed[0] && startsWith(listed[0])
        ? 0
        : items.length - 1;
  const active = moved === null ? suggested : Math.min(moved, items.length - 1);

  function show(input: HTMLInputElement) {
    // Open upward when the list would run off the bottom of the viewport.
    const rect = input.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    setUpward(below < 296 && rect.top > below);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setMoved(null);
  }

  function commit(name: string) {
    close();
    settled.current = true;
    onCommit(name);
  }

  function move(step: number) {
    const next = active < 0 && step < 0 ? items.length - 1 : active + step;
    const index = (next + items.length) % items.length;
    setMoved(index);
    listRef.current?.children[index]?.scrollIntoView({ block: "nearest" });
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const names = event.clipboardData
      .getData("text")
      .split(/[\n,;\t]+/)
      .map((name) => name.trim())
      .filter(Boolean);
    if (names.length < 2) return;
    event.preventDefault();
    close();
    settled.current = true;
    onPasteList(names);
  }

  return (
    <div className="skill-name">
      <input
        id={id}
        ref={ref}
        type="text"
        role="combobox"
        autoFocus={autoFocus}
        autoComplete="off"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={
          showList && active >= 0 ? `${listId}-${active}` : undefined
        }
        aria-invalid={invalid}
        aria-describedby={describedBy}
        value={value}
        placeholder={t("skillInput.placeholder")}
        onFocus={() => {
          settled.current = false;
        }}
        onChange={(event) => {
          settled.current = false;
          onChange(event.target.value);
          setMoved(null);
          show(event.target);
        }}
        onClick={(event) => show(event.currentTarget)}
        onPaste={onPaste}
        onBlur={() => {
          close();
          if (typed && !settled.current) onChange(exact?.name ?? typed);
        }}
        onKeyDown={(event) => {
          // Keys pressed while an input method composes belong to it.
          if (event.nativeEvent.isComposing) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!showList) show(event.currentTarget);
            else move(event.key === "ArrowDown" ? 1 : -1);
          } else if (event.key === "Enter") {
            // Never submits the project form from here.
            event.preventDefault();
            if (showList && active >= 0) commit(items[active].name);
            else if (typed) commit(exact?.name ?? typed);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            close();
          } else if (event.key === "Backspace" && value === "") {
            event.preventDefault();
            onEmptyBackspace();
          }
        }}
      />
      {showList && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={t("skillInput.suggested")}
          className={`select-list skill-name-list ${upward ? "upward" : ""}`}
        >
          {items.map((item, index) => (
            <li
              key={item.custom ? "custom" : item.name}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={`${index === active ? "active" : ""} ${item.custom ? "custom" : ""}`}
              onMouseMove={() => setMoved(index)}
              // Keep focus in the input so blur doesn't close the list first.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => commit(item.name)}
            >
              {item.custom ? (
                <span>
                  <Icon name="plus" size={14} />{" "}
                  {t("skillInput.use", { name: item.name })}
                </span>
              ) : (
                <span>{item.name}</span>
              )}
              <small>{peopleLabel(item.people)}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
