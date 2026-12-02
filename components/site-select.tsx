"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SiteSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type SiteSelectProps = {
  value: string;
  options: SiteSelectOption[];
  onChange: (value: string) => void;
  label?: string;
  ariaLabel?: string;
  className?: string;
};

function findEnabledIndex(options: SiteSelectOption[], start: number, direction: 1 | -1) {
  for (let index = start; index >= 0 && index < options.length; index += direction) {
    if (!options[index].disabled) return index;
  }
  return -1;
}

export default function SiteSelect({
  value,
  options,
  onChange,
  label,
  ariaLabel,
  className = "",
}: SiteSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listId = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];

  function openMenu(index = selectedIndex, direction: 1 | -1 = 1) {
    const start = index >= 0 ? index : direction === 1 ? 0 : options.length - 1;
    const nextIndex = findEnabledIndex(options, start, direction);
    setActiveIndex(
      nextIndex >= 0
        ? nextIndex
        : findEnabledIndex(options, direction === 1 ? options.length - 1 : 0, direction === 1 ? -1 : 1),
    );
    setIsOpen(true);
  }

  function closeMenu(restoreFocus = false) {
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  useEffect(() => {
    if (isOpen) optionRefs.current[activeIndex]?.focus();
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function moveActiveOption(index: number, direction: 1 | -1) {
    const nextIndex = findEnabledIndex(options, index, direction);
    if (nextIndex < 0) return;
    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(selectedIndex, event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      openMenu(0);
    } else if (event.key === "End") {
      event.preventDefault();
      openMenu(options.length - 1);
    }
  }

  function handleOptionKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActiveOption(activeIndex + 1, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActiveOption(activeIndex - 1, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveActiveOption(0, 1);
    } else if (event.key === "End") {
      event.preventDefault();
      moveActiveOption(options.length - 1, -1);
    } else if (event.key === "Tab") {
      window.setTimeout(() => {
        if (!rootRef.current?.contains(document.activeElement)) setIsOpen(false);
      }, 0);
    }
  }

  return (
    <div
      className={`site-select${isOpen ? " is-open" : ""}${className ? ` ${className}` : ""}`}
      ref={rootRef}
    >
      <button
        ref={triggerRef}
        className="site-select-trigger"
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => isOpen ? closeMenu() : openMenu()}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="site-select-trigger-copy">
          {label && <span className="site-select-label">{label}</span>}
          <strong>{selectedOption?.label ?? "Pilih"}</strong>
        </span>
        <span className="site-select-chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {isOpen && (
        <div className="site-select-menu" id={listId} role="listbox" aria-label={label ?? ariaLabel}>
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                ref={(element) => { optionRefs.current[index] = element; }}
                id={`${listId}-option-${index}`}
                className={`site-select-option${isSelected ? " is-selected" : ""}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={option.disabled}
                tabIndex={activeIndex === index ? 0 : -1}
                onFocus={() => setActiveIndex(index)}
                onKeyDown={handleOptionKeyDown}
                onClick={() => {
                  onChange(option.value);
                  closeMenu(true);
                }}
              >
                <span>{option.label}</span>
                <span className="site-select-check" aria-hidden="true">{isSelected ? "✓" : ""}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
