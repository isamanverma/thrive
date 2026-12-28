"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";

import type { UserPreferences } from "@/hooks/useUserPreferences";
import {
  MEAL_SLOT_LABELS,
  MEAL_SLOT_OPTIONS,
  WEEK_START_DAYS,
  type MealSlotOption,
  type ThemeOption,
} from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./SectionHeading";
import { SegmentedControl } from "./SegmentedControl";
import { StatusMessage } from "./StatusMessage";
import {
  SHORT_WEEKDAYS,
  WEEK_DAY_LABELS,
  type SaveStatus,
} from "./profileForm";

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
    <section className="py-6">
      <SectionHeading title="Planner & appearance">
        <div className="min-h-4">
          <StatusMessage
            status={prefStatus}
            error={prefError}
            savedText="Saved"
          />
        </div>
      </SectionHeading>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <p
            id="settings-week-label"
            className="mb-1.5 text-[13px] font-medium text-muted-foreground"
          >
            Week starts on
          </p>
          <SegmentedControl
            labelId="settings-week-label"
            value={weekStartDay}
            disabled={preferencesLoading}
            onChange={onWeekStartChange}
            className="grid-cols-7"
            options={WEEK_START_DAYS.map((day) => ({
              value: day.value,
              label: SHORT_WEEKDAYS[day.value],
              title: WEEK_DAY_LABELS[day.value],
            }))}
          />
        </div>

        <div className="min-w-0">
          <p
            id="settings-theme-label"
            className="mb-1.5 text-[13px] font-medium text-muted-foreground"
          >
            Theme
          </p>
          <SegmentedControl
            labelId="settings-theme-label"
            value={currentTheme}
            onChange={onThemeChange}
            className="grid-cols-3"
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
      </div>

      <div className="mt-5 border-t border-border/60 pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[13px] font-medium text-muted-foreground">
            Meal sections
          </p>
          <p className="text-[11px] text-muted-foreground">
            Shown on your meal chart
          </p>
        </div>
        <div
          role="group"
          aria-label="Meal sections"
          className="mt-2 flex flex-wrap gap-2"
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
                    <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                  )}
                </span>
                {MEAL_SLOT_LABELS[slot]}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Turn off sections you don&apos;t use — only enabled rows appear on
          the meal plan board.
        </p>
      </div>

      <div className="mt-5 grid min-w-0 gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-3">
          {(
            [
              {
                key: "emailRecap",
                label: "Weekly recap email",
                description:
                  "Meals, workouts, weight and streak for the week.",
              },
              {
                key: "emailReminders",
                label: "Reminder emails",
                description: "Evening meal nudge and weekly weigh-in check.",
              },
            ] as const
          ).map((item) => {
            const enabled = preferences[item.key];
            const descriptionId = `settings-pref-${item.key}-desc`;
            return (
              <div
                key={item.key}
                className="flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-foreground">
                    {item.label}
                  </p>
                  <p
                    id={descriptionId}
                    className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground"
                  >
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.label}
                  aria-describedby={descriptionId}
                  disabled={preferencesLoading}
                  onClick={() => onToggleEmailPreference(item.key)}
                  className="relative inline-flex h-10 w-12 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
                      enabled ? "bg-primary" : "bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "block size-5 rounded-full bg-background shadow-sm transition-transform duration-200",
                        enabled ? "translate-x-5" : "translate-x-0",
                      )}
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted-foreground">
            Timezone
          </p>
          <p className="mt-1.5 text-sm font-medium text-foreground">
            {preferences.timezone}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Detected from your browser. Used to schedule reminders and the
            weekly recap.
          </p>
        </div>
      </div>
    </section>
  );
}
