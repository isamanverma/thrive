"use client";

import type { KeyboardEvent, ReactNode, RefObject } from "react";
import { useEffect } from "react";
import { ChevronLeft, CornerDownLeft } from "lucide-react";

import { MIU_NAME } from "@/lib/miu/constants";
import type { MiuIconName } from "@/lib/miu/types";
import { MiuIcon } from "./MiuIcon";
import { MiuKbd } from "./MiuKbd";

export function MiuInputHeader({
  inputRef,
  value,
  onChange,
  onSubmit,
  onKeyDown,
  placeholder,
  ariaLabel,
  icon = "sparkles",
  onBack,
  backLabel,
  readOnly,
  disabled,
  autoFocusKey,
  right,
  showSubmit,
  submitLabel = "Submit",
  submitDisabled,
  ariaControls,
  ariaActiveDescendant,
  ariaExpanded,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  placeholder: string;
  ariaLabel: string;
  icon?: MiuIconName;
  onBack?: () => void;
  backLabel?: string;
  readOnly?: boolean;
  disabled?: boolean;
  autoFocusKey?: string | number;
  right?: ReactNode;
  showSubmit?: boolean;
  submitLabel?: string;
  submitDisabled?: boolean;
  ariaControls?: string;
  ariaActiveDescendant?: string;
  ariaExpanded?: boolean;
}) {
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [inputRef, autoFocusKey]);

  const submitDisabledState =
    Boolean(disabled) ||
    Boolean(readOnly) ||
    Boolean(submitDisabled) ||
    !value.trim();

  return (
    <div className="flex h-[3.75rem] w-full shrink-0 items-center gap-2 px-3 sm:px-3.5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel ?? `Back to ${MIU_NAME} commands`}
          title={backLabel ?? "Back"}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 active:scale-95 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
      )}
      <MiuIcon name={icon} className="size-4 shrink-0 text-primary" />
      <form
        className="flex min-w-0 flex-1 items-center gap-1.5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.();
        }}
      >
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={ariaLabel}
          role={ariaControls ? "combobox" : undefined}
          aria-expanded={ariaControls ? (ariaExpanded ?? true) : undefined}
          aria-controls={ariaControls}
          aria-activedescendant={ariaActiveDescendant}
          aria-autocomplete={ariaControls ? "list" : undefined}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          readOnly={readOnly}
          disabled={disabled}
          className="miu-island-input h-9 min-w-0 flex-1 bg-transparent px-0.5 text-[15px] font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:outline-none disabled:opacity-60"
        />
        {showSubmit && (
          <button
            type="submit"
            disabled={submitDisabledState}
            aria-label={submitLabel}
            title={submitLabel}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[background-color,transform,opacity] duration-150 active:scale-95 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35"
          >
            <CornerDownLeft className="size-4" aria-hidden="true" />
          </button>
        )}
      </form>
      {right}
      <MiuKbd className="hidden shrink-0 sm:inline-flex">Esc</MiuKbd>
    </div>
  );
}
