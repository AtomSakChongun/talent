"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./icon";

// The visible area a list can open into: the viewport, cut down by any
// ancestor that clips its overflow (a card with overflow: hidden, say).
function openSpace(element: HTMLElement) {
  let top = 0;
  let bottom = window.innerHeight;
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(node);
    if (overflowX === "visible" && overflowY === "visible") continue;
    const rect = node.getBoundingClientRect();
    top = Math.max(top, rect.top);
    bottom = Math.min(bottom, rect.bottom);
  }
  return { top, bottom };
}

export type SelectOption<T extends string | number> = {
  value: T;
  label: string;
};

// The native popup is drawn by the OS and can't be styled, so this renders a
// button + listbox with the same keyboard behaviour as <select>.
export function Select<T extends string | number>({
  value,
  options,
  onChange,
  label,
  labelledBy,
  className = "",
  disabled = false,
  placeholder,
  invalid = false,
  describedBy,
}: {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name when there is no visible label element. */
  label?: string;
  /** Id of a visible label element. */
  labelledBy?: string;
  className?: string;
  disabled?: boolean;
  /** Shown while nothing is chosen. Without it, the first option shows. */
  placeholder?: string;
  invalid?: boolean;
  /** Id of an error or hint shown with the field. */
  describedBy?: string;
}) {
  const id = useId();
  const buttonId = `${id}-button`;
  const listId = `${id}-list`;
  const hiddenLabelId = `${id}-label`;
  const nameId = labelledBy ?? hiddenLabelId;

  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const foundIndex = options.findIndex((option) => option.value === value);
  const selectedIndex = Math.max(0, foundIndex);
  const selected =
    foundIndex < 0 && placeholder !== undefined
      ? undefined
      : options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    // Without preventScroll, focusing a list that pokes out of a clipping
    // card scrolls the card itself and hides its first rows.
    listRef.current?.focus({ preventScroll: true });
    function closeOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Scroll only the list: scrollIntoView would also scroll the page and
    // any clipping card around it.
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!list || !item) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    else if (
      item.offsetTop + item.offsetHeight >
      list.scrollTop + list.clientHeight
    )
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
  }, [open, active]);

  function show(index = selectedIndex) {
    if (disabled) return;
    // Open upward when the list would be cut off below, by the viewport or
    // by a card that clips its overflow.
    const button = buttonRef.current;
    const listHeight = Math.min(280, options.length * 38 + 12);
    if (button) {
      const rect = button.getBoundingClientRect();
      const space = openSpace(button);
      const below = space.bottom - rect.bottom;
      const above = rect.top - space.top;
      setUpward(below < listHeight + 8 && above > below);
    }
    setActive(index);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function choose(index: number) {
    onChange(options[index].value);
    close();
  }

  function onButtonKeyDown(event: KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      show();
    }
  }

  function onListKeyDown(event: KeyboardEvent) {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key.length === 1) {
      // Type a letter to jump to the next option that starts with it.
      const key = event.key.toLowerCase();
      const order = [...options.keys()].map(
        (i) => (active + 1 + i) % options.length,
      );
      const match = order.find((i) =>
        options[i].label.toLowerCase().startsWith(key),
      );
      if (match !== undefined) setActive(match);
    }
  }

  return (
    <div
      className={`select ${invalid ? "invalid" : ""} ${className}`}
      ref={rootRef}
    >
      {!labelledBy && label && (
        <span id={hiddenLabelId} className="sr-only">
          {label}
        </span>
      )}
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${nameId} ${buttonId}`}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onButtonKeyDown}
      >
        <span className={`select-value ${selected ? "" : "placeholder"}`}>
          {selected?.label ?? placeholder}
        </span>
        <Icon name="chevron" size={14} />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={nameId}
          aria-activedescendant={`${id}-option-${active}`}
          className={`select-list ${upward ? "upward" : ""}`}
          onKeyDown={onListKeyDown}
        >
          {options.map((option, index) => {
            const isSelected = option === selected;
            return (
              <li
                key={String(option.value)}
                id={`${id}-option-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                className={index === active ? "active" : ""}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
              >
                <span>{option.label}</span>
                {isSelected && <Icon name="check" size={14} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
