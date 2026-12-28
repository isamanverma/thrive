"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useClerk } from "@clerk/nextjs";
import { AlertCircle } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { BlurFade } from "@/components/magicui/blur-fade";
import { DataSection } from "@/components/dashboard/settings/DataSection";
import { PreferencesSection } from "@/components/dashboard/settings/PreferencesSection";
import { ProfileIdCard } from "@/components/dashboard/settings/ProfileIdCard";
import { TargetPreview } from "@/components/dashboard/settings/TargetPreview";
import {
  buildTargetPreview,
  formFromUser,
  payloadFromForm,
  validateForm,
  type ProfileForm,
  type SaveStatus,
  type SettingsUser,
} from "@/components/dashboard/settings/profileForm";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import {
  MEAL_SLOT_OPTIONS,
  THEME_OPTIONS,
  type MealSlotOption,
  type ThemeOption,
} from "@/lib/profileOptions";

import SettingsLoading from "./loading";

const PAGE_SUBTITLE = "Profile, targets, preferences and data";

export default function SettingsPage() {
  const { openUserProfile } = useClerk();
  const { theme: activeTheme, setTheme } = useTheme();
  const {
    preferences,
    isLoading: preferencesLoading,
    updatePreferences,
  } = useUserPreferences();

  const [user, setUser] = useState<SettingsUser | null>(null);
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    age: "",
    weight: "",
    height: "",
    sex: "",
    activityLevel: "",
    goals: [],
    dietPreference: [],
  });
  const [savedSnapshot, setSavedSnapshot] = useState("");

  const [userLoading, setUserLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [profileStatus, setProfileStatus] = useState<SaveStatus>("idle");
  const [profileError, setProfileError] = useState<string | null>(null);

  const [weekStartDay, setWeekStartDay] = useState(preferences.weekStartDay);
  const [prefStatus, setPrefStatus] = useState<SaveStatus>("idle");
  const [prefError, setPrefError] = useState<string | null>(null);

  const [mounted, setMounted] = useState(false);
  const [exportStatus, setExportStatus] = useState<SaveStatus>("idle");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setWeekStartDay(preferences.weekStartDay);
  }, [preferences.weekStartDay]);

  const loadUser = async () => {
    setUserLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/user");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to load your profile");
      }
      const loadedUser = data.user as SettingsUser;
      const loadedForm = formFromUser(loadedUser);
      setUser(loadedUser);
      setForm(loadedForm);
      setSavedSnapshot(JSON.stringify(payloadFromForm(loadedForm)));
      setProfileStatus("idle");
      setProfileError(null);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Failed to load your profile",
      );
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    void loadUser();
  }, []);

  const profilePayload = useMemo(() => payloadFromForm(form), [form]);
  const validationError = useMemo(() => validateForm(form), [form]);
  const isProfileDirty = useMemo(
    () => JSON.stringify(profilePayload) !== savedSnapshot,
    [profilePayload, savedSnapshot],
  );

  const { previewTargets, previewWeight, bmi, hasCompleteMetrics } = useMemo(
    () => buildTargetPreview(form),
    [form],
  );

  const updateForm = (patch: Partial<ProfileForm>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    if (profileStatus === "saved" || profileStatus === "error") {
      setProfileStatus("idle");
      setProfileError(null);
    }
  };

  const toggleGoal = (goal: string) => {
    updateForm({
      goals: form.goals.includes(goal)
        ? form.goals.filter((item) => item !== goal)
        : [...form.goals, goal],
    });
  };

  const toggleDiet = (diet: string) => {
    if (diet === "None") {
      updateForm({
        dietPreference: form.dietPreference.includes("None") ? [] : ["None"],
      });
      return;
    }
    const withoutNone = form.dietPreference.filter((item) => item !== "None");
    updateForm({
      dietPreference: withoutNone.includes(diet)
        ? withoutNone.filter((item) => item !== diet)
        : [...withoutNone, diet],
    });
  };

  const handleSaveProfile = async () => {
    if (validationError) {
      setProfileStatus("error");
      setProfileError(validationError);
      toast.error(validationError);
      return;
    }

    setProfileStatus("saving");
    setProfileError(null);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profilePayload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save profile");
      }
      const updatedUser = data.user as SettingsUser;
      const updatedForm = formFromUser(updatedUser);
      setUser(updatedUser);
      setForm(updatedForm);
      setSavedSnapshot(JSON.stringify(payloadFromForm(updatedForm)));
      setProfileStatus("saved");
      toast.success("Profile saved");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save profile";
      setProfileStatus("error");
      setProfileError(message);
      toast.error(message);
    }
  };

  const savePreference = async (
    updates: Parameters<typeof updatePreferences>[0],
  ): Promise<boolean> => {
    setPrefStatus("saving");
    setPrefError(null);
    const ok = await updatePreferences(updates);
    if (ok) {
      setPrefStatus("saved");
      toast.success("Preferences saved");
    } else {
      setPrefStatus("error");
      setPrefError("Failed to save");
      toast.error("Failed to save preference");
    }
    return ok;
  };

  const handleWeekStartChange = async (value: number) => {
    const previous = weekStartDay;
    setWeekStartDay(value);
    const ok = await savePreference({ weekStartDay: value });
    if (!ok) setWeekStartDay(previous);
  };

  const handleThemeChange = async (value: ThemeOption) => {
    const previous = activeTheme ?? preferences.theme;
    setTheme(value);
    const ok = await savePreference({ theme: value });
    if (!ok) setTheme(previous);
  };

  const handleToggleEmailPreference = async (
    key: "emailRecap" | "emailReminders",
  ) => {
    await savePreference({ [key]: !preferences[key] });
  };

  const handleToggleMealSlot = async (slot: MealSlotOption) => {
    const enabled = preferences.mealSlots.includes(slot);
    const next = enabled
      ? preferences.mealSlots.filter((item) => item !== slot)
      : MEAL_SLOT_OPTIONS.filter(
          (item) => item === slot || preferences.mealSlots.includes(item),
        );
    if (next.length === 0) return;
    await savePreference({ mealSlots: next });
  };

  const handleExport = async () => {
    setExportStatus("saving");
    try {
      const res = await fetch("/api/user/export");
      if (!res.ok) {
        throw new Error("Export failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `thrive-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setExportStatus("saved");
      toast.success("Export downloaded");
    } catch {
      setExportStatus("error");
      toast.error("Export failed");
    }
  };

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (profileStatus === "saving" || !isProfileDirty || validationError) {
      return;
    }
    void handleSaveProfile();
  };

  const currentTheme: ThemeOption =
    mounted &&
    activeTheme &&
    (THEME_OPTIONS as readonly string[]).includes(activeTheme)
      ? (activeTheme as ThemeOption)
      : (preferences.theme as ThemeOption);

  const rootClass =
    "mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col overflow-hidden";

  if (userLoading) {
    return <SettingsLoading />;
  }

  if (loadError || !user) {
    return (
      <div className={rootClass} data-skeleton-root="settings">
        <PageHeader title="Settings" subtitle={PAGE_SUBTITLE} />
        <div className="flex flex-wrap items-center gap-3 py-5 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1">
            {loadError || "Could not load your settings."}
          </span>
          <Button
            size="sm"
            variant="outline"
            className="h-10 rounded-lg px-4 sm:h-9"
            onClick={() => void loadUser()}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass} data-skeleton-root="settings">
      <PageHeader title="Settings" subtitle={PAGE_SUBTITLE} />

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
        <BlurFade delay={0.04}>
          <div className="grid gap-6 pb-6 pt-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
            <ProfileIdCard
              form={form}
              email={user.email}
              updateForm={updateForm}
              onToggleGoal={toggleGoal}
              onToggleDiet={toggleDiet}
              onSubmit={handleProfileSubmit}
              profileStatus={profileStatus}
              profileError={profileError}
              validationError={validationError}
              isProfileDirty={isProfileDirty}
            />

            <div className="min-w-0 divide-y divide-border/60">
              <TargetPreview
                previewTargets={previewTargets}
                previewWeight={previewWeight}
                bmi={bmi}
                hasCompleteMetrics={hasCompleteMetrics}
              />
              <PreferencesSection
                preferences={preferences}
                preferencesLoading={preferencesLoading}
                weekStartDay={weekStartDay}
                prefStatus={prefStatus}
                prefError={prefError}
                currentTheme={currentTheme}
                onWeekStartChange={(value) => void handleWeekStartChange(value)}
                onThemeChange={(value) => void handleThemeChange(value)}
                onToggleEmailPreference={(key) =>
                  void handleToggleEmailPreference(key)
                }
                onToggleMealSlot={(slot) => void handleToggleMealSlot(slot)}
              />
              <DataSection
                email={user.email}
                exportStatus={exportStatus}
                onManageAccount={() => openUserProfile()}
                onExport={() => void handleExport()}
              />
            </div>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
