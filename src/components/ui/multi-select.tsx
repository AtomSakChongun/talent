"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./icon";
import { useLocale } from "@/stores/locale-store";

export type MultiSelectOption = {
  value: string;
  /** Short context shown on the right, e.g. "4 people". */
  meta?: string;
};

const MAX_SUGGESTIONS = 8;

// Chips plus a type-ahead list (WAI-ARIA combobox). Typing filters the
// options; Enter adds the highlighted one, or the typed text when nothing
// matches; Backspace on an empty input removes the last chip.
export function MultiSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  invalid = false,
  describedBy,
}: {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: MultiSelectOption[];
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const listId = `${useId()}-list`;
  const { t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpenState] = useState(false);
  const [upward, setUpward] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Open upward when the list would run off the bottom of the viewport.
  function setOpen(next: boolean) {
    if (next && !open) {
      const rect = rootRef.current?.getBoundingClientRect();
      if (rect) {
        const below = window.innerHeight - rect.bottom;
        setUpward(below < 300 && rect.top > below);
      }
    }
    setOpenState(next);
  }
  const [active, setActive] = useState(0);

  const term = query.trim().toLowerCase();
  const chosen = new Set(value.map((item) => item.toLowerCase()));
  const matches = options
    .filter(
      (option) =>
        !chosen.has(option.value.toLowerCase()) &&
        option.value.toLowerCase().includes(term),
    )
    // Prefix matches first, then alphabetical.
    .sort(
      (a, b) =>
        Number(b.value.toLowerCase().startsWith(term)) -
          Number(a.value.toLowerCase().startsWith(term)) ||
        a.value.localeCompare(b.value),
    )
    .slice(0, MAX_SUGGESTIONS);
  // Offer to add the typed text only when nothing listed starts with it,
  // so "no" suggests Node.js instead of a new skill called "no".
  const exists =
    chosen.has(term) ||
    options.some((option) => option.value.toLowerCase().startsWith(term));
  const items: { value: string; meta?: string; custom?: boolean }[] = [
    ...matches,
    ...(term && !exists ? [{ value: query.trim(), custom: true }] : []),
  ];
  const showList = open && items.length > 0;
  const activeIndex = Math.min(active, Math.max(0, items.length - 1));

  function add(next: string) {
    if (!next || chosen.has(next.toLowerCase())) return;
    onChange([...value, next]);
    setQuery("");
    setActive(0);
    inputRef.current?.focus();
  }

  function remove(item: string) {
    onChange(value.filter((current) => current !== item));
    inputRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) =>
        items.length ? (current + step + items.length) % items.length : 0,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (showList) add(items[activeIndex].value);
      else if (query.trim()) add(query.trim());
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Backspace" && !query && value.length) {
      remove(value[value.length - 1]);
    }
  }

  return (
    <div
      ref={rootRef}
      className={`multi-select ${invalid ? "invalid" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div
        className="multi-select-control"
        onMouseDown={(event) => {
          // Clicking the empty part of the box focuses the input.
          if (event.target === event.currentTarget) {
            event.preventDefault();
            inputRef.current?.focus();
            setOpen(true);
          }
        }}
      >
        {value.map((item) => (
          <span className="tag removable" key={item}>
            {item}
            <button
              type="button"
              aria-label={`Remove ${item}`}
              onClick={() => remove(item)}
            >
              <Icon name="close" size={12} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList ? `${listId}-${activeIndex}` : undefined
          }
          aria-invalid={invalid}
          aria-describedby={describedBy}
          autoComplete="off"
          value={query}
          placeholder={value.length ? t("common.addAnotherSkill") : placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </div>
      {showList && (
        <ul
          className={`select-list multi-select-list ${upward ? "upward" : ""}`}
          id={listId}
          role="listbox"
        >
          {items.map((item, index) => (
            <li
              key={item.custom ? `custom-${item.value}` : item.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={`${index === activeIndex ? "active" : ""} ${item.custom ? "custom" : ""}`}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => add(item.value)}
            >
              <span>
                {item.custom ? (
                  <>
                    <Icon name="plus" size={14} />{" "}
                    {t("common.addItem", { item: item.value })}
                  </>
                ) : (
                  item.value
                )}
              </span>
              {item.meta && <small>{item.meta}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
