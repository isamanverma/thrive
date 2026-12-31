"use client";

import {
  Bell,
  CalendarRange,
  Check,
  Monitor,
  Moon,
  Palette,
  Sun,
} from "lucide-react";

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
import { SettingsCardHeader } from "./SettingsCardHeader";
import { ToggleSwitch } from "./SettingsToggle";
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
    <div className="space-y-4">
      <div className="flex min-h-4 justify-end" aria-live="polite">
        <StatusMessage status={prefStatus} error={prefError} savedText="Saved" />
      </div>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader icon={Palette} title="Appearance" />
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
        <SettingsCardHeader icon={CalendarRange} title="Planner" />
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
            <p className="text-xs font-medium text-muted-foreground">
              Meal sections
            </p>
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
              Only enabled sections appear on your meal plan board.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader icon={Bell} title="Notifications & email" />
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
            Detected automatically.
          </p>
        </div>
      </section>
    </div>
  );
}
