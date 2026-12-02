"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./icon";
import type { SelectOption } from "./select";
import { useLocale } from "@/stores/locale-store";

// A text input that filters a list as you type. Only an option from the list
// can be chosen: typing alone never sets the value, and leaving the field puts
// the chosen option's label back.
export function Combobox({
  id,
  value,
  options,
  onChange,
  placeholder,
  emptyText,
  invalid = false,
  describedBy,
}: {
  /** Id of the input, for a <label htmlFor>. */
  id: string;
  value: string;
  options: SelectOption<string>[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** Shown in the list when nothing matches what was typed. */
  emptyText?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const listId = `${useId()}-list`;
  const { t } = useLocale();
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  // Null while not typing: the input shows the chosen option's label.
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const selected = options.find((option) => option.value === value);
  const text = query ?? selected?.label ?? "";
  const term = (query ?? "").trim().toLowerCase();
  const matches = term
    ? options.filter((option) => option.label.toLowerCase().includes(term))
    : options;
  const selectedIndex = matches.findIndex((option) => option.value === value);

  function show(input: HTMLInputElement, index: number) {
    // Open upward when the list would run off the bottom of the viewport.
    const rect = input.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    setUpward(below < 288 && rect.top > below);
    setActive(Math.max(0, index));
    setOpen(true);
  }

  function choose(option: SelectOption<string>) {
    onChange(option.value);
    setQuery(null);
    setOpen(false);
  }

  function reset() {
    setQuery(null);
    setOpen(false);
  }

  function move(index: number) {
    setActive(index);
    listRef.current
      ?.querySelector(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = matches.length - 1;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        show(event.currentTarget, selectedIndex);
        return;
      }
      move(
        event.key === "ArrowDown"
          ? Math.min(last, active + 1)
          : Math.max(0, active - 1),
      );
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (matches[active]) choose(matches[active]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      reset();
    }
  }

  return (
    <div className={`select combobox ${open ? "open" : ""}`}>
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open && matches[active] ? `${listId}-${active}` : undefined
        }
        aria-invalid={invalid}
        aria-describedby={describedBy}
        value={text}
        placeholder={placeholder}
        onChange={(event) => {
          setQuery(event.target.value);
          show(event.currentTarget, 0);
        }}
        onClick={(event) => {
          if (!open) show(event.currentTarget, selectedIndex);
        }}
        onKeyDown={onKeyDown}
        onBlur={reset}
      />
      <Icon name="chevron" size={14} />
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className={`select-list ${upward ? "upward" : ""}`}
        >
          {matches.length ? (
            matches.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value}
                  id={`${listId}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  className={index === active ? "active" : ""}
                  onMouseEnter={() => setActive(index)}
                  // Keep focus in the input so blur doesn't close the list first.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                >
                  <span>{option.label}</span>
                  {isSelected && <Icon name="check" size={14} />}
                </li>
              );
            })
          ) : (
            <li className="select-empty">
              {emptyText ?? t("common.noMatches")}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
