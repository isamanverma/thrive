"use client";

import { Focus, RotateCcw, Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  accessibilityPreferencesEqual,
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  type AccessibilityPreferences,
  type TextSizeOption,
} from "@/lib/accessibilityPreferences";
import { cn } from "@/lib/utils";

import { SegmentedControl } from "./SegmentedControl";
import { SettingsCardHeader } from "./SettingsCardHeader";
import { ToggleSwitch } from "./SettingsToggle";
import { StatusMessage } from "./StatusMessage";
import type { SaveStatus } from "./profileForm";

const TEXT_SIZE_LABELS: Array<{ value: TextSizeOption; label: string }> = [
  { value: "default", label: "Default" },
  { value: "large", label: "Large" },
  { value: "xlarge", label: "Extra large" },
];

export function AccessibilitySection({
  accessibility,
  disabled,
  status,
  error,
  onChange,
  onReset,
}: {
  accessibility: AccessibilityPreferences;
  disabled: boolean;
  status: SaveStatus;
  error: string | null;
  onChange: (updates: Partial<AccessibilityPreferences>) => void;
  onReset: () => void;
}) {
  const isDefault = accessibilityPreferencesEqual(
    accessibility,
    DEFAULT_ACCESSIBILITY_PREFERENCES,
  );

  return (
    <div className="space-y-4">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <div className="min-w-0">
          {status === "idle" ? (
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Changes save automatically and sync to your account.
            </p>
          ) : (
            <StatusMessage status={status} error={error} savedText="Saved" />
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled || isDefault}
          onClick={onReset}
          className="-mr-1.5 h-8 shrink-0 rounded-lg px-2.5 text-xs text-muted-foreground"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset defaults
        </Button>
      </div>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader
          icon={Type}
          title="Reading"
          description="Tune text size and contrast for comfortable reading."
        />
        <div className="mt-4">
          <p
            id="settings-text-size-label"
            className="mb-1.5 text-xs font-medium text-muted-foreground"
          >
            Text size
          </p>
          <SegmentedControl
            labelId="settings-text-size-label"
            value={accessibility.textSize}
            disabled={disabled}
            onChange={(textSize) => onChange({ textSize })}
            className="grid-cols-3 sm:max-w-md"
            options={TEXT_SIZE_LABELS}
          />
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Scales labels, body text and headings without changing page layout.
          </p>
        </div>
        <div className="mt-4 divide-y divide-border/60 border-t border-border/60 pt-1">
          <ToggleSwitch
            checked={accessibility.highContrast}
            label="High contrast"
            description="Stronger text, border and focus contrast in light and dark themes."
            disabled={disabled}
            onToggle={() => onChange({ highContrast: !accessibility.highContrast })}
          />
          <ToggleSwitch
            checked={accessibility.underlineLinks}
            label="Underline links"
            description="Keep links in page content underlined so they stand out."
            disabled={disabled}
            onToggle={() => onChange({ underlineLinks: !accessibility.underlineLinks })}
          />
        </div>
        <p className="mt-4 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
          Links in page content will look{" "}
          <span
            className={cn(
              "font-medium text-primary",
              accessibility.underlineLinks &&
                "underline decoration-[0.08em] underline-offset-[0.18em]",
            )}
          >
            like this
          </span>
          .
        </p>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader
          icon={Focus}
          title="Motion & focus"
          description="Control movement and make keyboard focus easier to spot."
        />
        <div className="mt-4 divide-y divide-border/60">
          <ToggleSwitch
            checked={accessibility.reduceMotion}
            label="Reduce motion"
            description="Minimize animations and transitions. Your device's motion setting is always respected."
            disabled={disabled}
            onToggle={() => onChange({ reduceMotion: !accessibility.reduceMotion })}
          />
          <ToggleSwitch
            checked={accessibility.strongFocus}
            label="Stronger focus outline"
            description="Show a thicker, high-contrast outline around the control you're focused on."
            disabled={disabled}
            onToggle={() => onChange({ strongFocus: !accessibility.strongFocus })}
          />
        </div>
      </section>

      <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
        Saved to your Thrive account and applied on every device you sign in to.
      </p>
    </div>
  );
}
