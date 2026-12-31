"use client";

import { useCallback } from "react";
import { toast } from "sonner";

import type { UserPreferences } from "@/hooks/useUserPreferences";
import {
  applyAccessibilityPreferencesToDocument,
  writeStoredAccessibilityPreferences,
  type AccessibilityPreferences,
  type TextSizeOption,
} from "@/lib/accessibilityPreferences";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
import { deleteExerciseActivity } from "@/lib/exerciseActivitiesClient";
import { toggleExercisePlanItem } from "@/lib/exercisePlansClient";
import type { MealEntryView } from "@/lib/mealEntry";
import { notifyMiuDataChanged } from "@/lib/miu/events";
import {
  formatMiuDateLabel,
  formatMiuDuration,
  formatMiuKcal,
  formatMiuWeight,
  MIU_SLOT_LABELS,
} from "@/lib/miu/format";
import type { MiuSettingKey, MiuSettingValue } from "@/lib/miu/types";
import { deleteMeal } from "@/lib/mealsClient";
import { deleteWeightEntry, updateWeightEntry } from "@/lib/progressClient";

import type { MiuWeightSaved } from "../MiuWeightPanel";
import type { MiuWorkoutToggledItem } from "../MiuWorkoutPanel";

function applyPreferenceEffects(
  key: MiuSettingKey,
  value: MiuSettingValue,
  base: UserPreferences,
  setTheme: (theme: string) => void,
) {
  if (key === "theme") {
    setTheme(String(value));
    return;
  }
  if (
    key === "textSize" ||
    key === "highContrast" ||
    key === "reduceMotion" ||
    key === "underlineLinks" ||
    key === "strongFocus"
  ) {
    const next: AccessibilityPreferences = {
      textSize: base.textSize,
      highContrast: base.highContrast,
      reduceMotion: base.reduceMotion,
      underlineLinks: base.underlineLinks,
      strongFocus: base.strongFocus,
    };
    if (key === "textSize") next.textSize = value as TextSizeOption;
    else if (key === "highContrast") next.highContrast = Boolean(value);
    else if (key === "reduceMotion") next.reduceMotion = Boolean(value);
    else if (key === "underlineLinks") next.underlineLinks = Boolean(value);
    else if (key === "strongFocus") next.strongFocus = Boolean(value);
    applyAccessibilityPreferencesToDocument(next);
    writeStoredAccessibilityPreferences(next);
  }
}

export function useMiuActions({
  closePalette,
  todayKey,
  preferences,
  updatePreferences,
  setTheme,
}: {
  closePalette: () => void;
  todayKey: string;
  preferences: UserPreferences;
  updatePreferences: (
    updates: Partial<UserPreferences>,
  ) => Promise<boolean>;
  setTheme: (theme: string) => void;
}) {
  const applySetting = useCallback(
    async (key: MiuSettingKey, value: MiuSettingValue, label: string) => {
      const current = (preferences as unknown as Record<string, unknown>)[key];
      closePalette();
      if (current === value) {
        toast(`${label} — already set`);
        return;
      }
      const update = { [key]: value } as unknown as Partial<UserPreferences>;
      const ok = await updatePreferences(update);
      if (!ok) {
        toast.error("Couldn't update that setting");
        return;
      }
      const nextPrefs = { ...preferences, [key]: value } as UserPreferences;
      applyPreferenceEffects(key, value, nextPrefs, setTheme);
      toast.success(label, {
        action: {
          label: "Undo",
          onClick: () => {
            void (async () => {
              const reverted = await updatePreferences({
                [key]: current,
              } as unknown as Partial<UserPreferences>);
              if (!reverted) {
                toast.error("Couldn't undo that change");
                return;
              }
              applyPreferenceEffects(
                key,
                current as MiuSettingValue,
                preferences,
                setTheme,
              );
              toast.success("Reverted");
            })();
          },
        },
      });
    },
    [closePalette, preferences, setTheme, updatePreferences],
  );

  const handleMealSaved = useCallback(
    (entry: MealEntryView, action: "log" | "plan") => {
      closePalette();
      toast.success(action === "plan" ? "Meal planned" : "Meal logged", {
        description: `${entry.title} · ${MIU_SLOT_LABELS[entry.slot]} · ${formatMiuKcal(entry.macros.calories)}`,
        action: {
          label: "Undo",
          onClick: () => {
            void (async () => {
              try {
                await deleteMeal(entry.id);
                notifyMiuDataChanged();
                toast.success("Meal removed");
              } catch {
                toast.error("Couldn't undo that");
              }
            })();
          },
        },
      });
      notifyMiuDataChanged();
    },
    [closePalette],
  );

  const handleWeightSaved = useCallback(
    ({ entry, previous }: MiuWeightSaved) => {
      closePalette();
      if (entry.weight == null) return;
      toast.success(`Weight logged · ${formatMiuWeight(entry.weight)}`, {
        description: formatMiuDateLabel(entry.date, todayKey),
        action: {
          label: "Undo",
          onClick: () => {
            void (async () => {
              try {
                if (previous && previous.weight != null) {
                  await updateWeightEntry(previous.id, {
                    weight: previous.weight,
                    notes: previous.notes,
                  });
                } else {
                  await deleteWeightEntry(entry.id);
                }
                notifyMiuDataChanged();
                toast.success("Weight entry reverted");
              } catch {
                toast.error("Couldn't undo that");
              }
            })();
          },
        },
      });
      notifyMiuDataChanged();
    },
    [closePalette, todayKey],
  );

  const handleActivitySaved = useCallback((activity: ExerciseActivityView) => {
    closePalette();
    toast.success("Activity logged", {
      description: `${activity.title} · ${formatMiuDuration(activity.durationMinutes)}`,
      action: {
        label: "Undo",
        onClick: () => {
          void (async () => {
            try {
              await deleteExerciseActivity(activity.id);
              notifyMiuDataChanged();
              toast.success("Activity removed");
            } catch {
              toast.error("Couldn't undo that");
            }
          })();
        },
      },
    });
    notifyMiuDataChanged();
  }, [closePalette]);

  const handleWorkoutSaved = useCallback(
    (items: MiuWorkoutToggledItem[]) => {
      closePalette();
      const count = items.length;
      toast.success(
        `${count} ${count === 1 ? "item" : "items"} checked off`,
        {
          description: "Today's workout updated",
          action: {
            label: "Undo",
            onClick: () => {
              void (async () => {
                try {
                  for (const item of items) {
                    await toggleExercisePlanItem(
                      item.planId,
                      item.itemId,
                      false,
                      todayKey,
                    );
                  }
                  notifyMiuDataChanged();
                  toast.success("Workout unchecked");
                } catch {
                  toast.error("Couldn't undo that");
                }
              })();
            },
          },
        },
      );
      notifyMiuDataChanged();
    },
    [closePalette, todayKey],
  );

  return {
    applySetting,
    handleMealSaved,
    handleWeightSaved,
    handleActivitySaved,
    handleWorkoutSaved,
  };
}
