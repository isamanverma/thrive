"use client";

import { Bell, CalendarRange, Check, Monitor, Moon, Palette, Sun } from "lucide-react";

import type { UserPreferences } from "@/hooks/useUserPreferences";
import {
  MEAL_SLOT_LABELS,
  MEAL_SLOT_OPTIONS,
  WEEK_START_DAYS,
  type MealSlotOption,
  type ThemeOption,
} from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

import { SegmentedControl } from "./SegmentedControl";
import { StatusMessage } from "./StatusMessage";
import {
  SHORT_WEEKDAYS,
  WEEK_DAY_LABELS,
  type SaveStatus,
} from "./profileForm";

function CardHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Palette;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  label,
  description,
  disabled,
  onToggle,
}: {
  checked: boolean;
  label: string;
  description: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  const descriptionId = `settings-pref-${label.toLowerCase().replace(/\s+/g, "-")}-desc`;
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p
          id={descriptionId}
          className="mt-0.5 text-xs leading-relaxed text-muted-foreground"
        >
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={onToggle}
        className="relative inline-flex h-10 w-12 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
            checked ? "bg-primary" : "bg-muted",
          )}
        >
          <span
            className={cn(
              "block size-5 rounded-full bg-background shadow-sm transition-transform duration-200",
              checked ? "translate-x-5" : "translate-x-0",
            )}
          />
        </span>
      </button>
    </div>
  );
}

export function PreferencesSection({
  preferences,
  preferencesLoading,
  weekStartDay,
  prefStatus,
  prefError,
  currentTheme,
  onWeekStartChange,
  onThemeChange,
  onToggleEmailPreference,
  onToggleMealSlot,
}: {
  preferences: UserPreferences;
  preferencesLoading: boolean;
  weekStartDay: number;
  prefStatus: SaveStatus;
  prefError: string | null;
  currentTheme: ThemeOption;
  onWeekStartChange: (value: number) => void;
  onThemeChange: (value: ThemeOption) => void;
  onToggleEmailPreference: (key: "emailRecap" | "emailReminders") => void;
  onToggleMealSlot: (slot: MealSlotOption) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex min-h-4 justify-end" aria-live="polite">
        <StatusMessage status={prefStatus} error={prefError} savedText="Saved" />
      </div>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <CardHeader
          icon={Palette}
          title="Appearance"
          description="Choose how Thrive looks on this device."
        />
        <div className="mt-4">
          <p
            id="settings-theme-label"
            className="mb-1.5 text-xs font-medium text-muted-foreground"
          >
            Theme
          </p>
          <SegmentedControl
            labelId="settings-theme-label"
            value={currentTheme}
            onChange={onThemeChange}
            className="grid-cols-3 sm:max-w-sm"
            options={[
              {
                value: "light",
                label: "Light",
                icon: <Sun className="h-3.5 w-3.5" />,
              },
              {
                value: "dark",
                label: "Dark",
                icon: <Moon className="h-3.5 w-3.5" />,
              },
              {
                value: "system",
                label: "System",
                icon: <Monitor className="h-3.5 w-3.5" />,
              },
            ]}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <CardHeader
          icon={CalendarRange}
          title="Planner"
          description="Control how your meal plan board is organized."
        />
        <div className="mt-4 space-y-5">
          <div>
            <p
              id="settings-week-label"
              className="mb-1.5 text-xs font-medium text-muted-foreground"
            >
              Week starts on
            </p>
            <SegmentedControl
              labelId="settings-week-label"
              value={weekStartDay}
              disabled={preferencesLoading}
              onChange={onWeekStartChange}
              className="grid-cols-7 sm:max-w-md"
              options={WEEK_START_DAYS.map((day) => ({
                value: day.value,
                label: SHORT_WEEKDAYS[day.value],
                title: WEEK_DAY_LABELS[day.value],
              }))}
            />
          </div>

          <div className="border-t border-border/60 pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Meal sections
              </p>
              <p className="text-[11px] text-muted-foreground">
                Shown on your meal chart
              </p>
            </div>
            <div
              role="group"
              aria-label="Meal sections"
              className="mt-2.5 flex flex-wrap gap-2"
            >
              {MEAL_SLOT_OPTIONS.map((slot) => {
                const enabled = preferences.mealSlots.includes(slot);
                const isLastEnabled =
                  enabled && preferences.mealSlots.length === 1;
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={enabled}
                    disabled={preferencesLoading || isLastEnabled}
                    title={
                      isLastEnabled
                        ? "Keep at least one meal section on"
                        : undefined
                    }
                    onClick={() => onToggleMealSlot(slot)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-60",
                      enabled
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full border transition-colors",
                        enabled
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border/80 bg-background",
                      )}
                    >
                      {enabled && (
                        <Check
                          className="size-2.5"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    {MEAL_SLOT_LABELS[slot]}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">
              Turn off sections you don&apos;t use — only enabled rows appear on
              the meal plan board.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <CardHeader
          icon={Bell}
          title="Notifications & email"
          description="Choose which emails Thrive sends you."
        />
        <div className="mt-4 divide-y divide-border/60">
          <ToggleSwitch
            checked={preferences.emailRecap}
            label="Weekly recap email"
            description="Meals, workouts, weight and streak for the week."
            disabled={preferencesLoading}
            onToggle={() => onToggleEmailPreference("emailRecap")}
          />
          <ToggleSwitch
            checked={preferences.emailReminders}
            label="Reminder emails"
            description="Evening meal nudge and weekly weigh-in check."
            disabled={preferencesLoading}
            onToggle={() => onToggleEmailPreference("emailReminders")}
          />
        </div>
        <div className="mt-4 border-t border-border/60 pt-4">
          <p className="text-xs font-medium text-muted-foreground">Timezone</p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {preferences.timezone}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Detected from your browser. Used to schedule reminders and the
            weekly recap.
          </p>
        </div>
      </section>
    </div>
  );
}
