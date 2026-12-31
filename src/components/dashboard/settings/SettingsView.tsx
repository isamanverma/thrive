"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { BlurFade } from "@/components/magicui/blur-fade";
import { AccessibilitySection } from "@/components/dashboard/settings/AccessibilitySection";
import { AccountSection } from "@/components/dashboard/settings/AccountSection";
import { MiuSection } from "@/components/dashboard/settings/MiuSection";
import { PreferencesSection } from "@/components/dashboard/settings/PreferencesSection";
import { ProfileSection } from "@/components/dashboard/settings/ProfileSection";
import { TargetsSection } from "@/components/dashboard/settings/TargetsSection";
import {
  buildTargetPreview,
  formFromUser,
  payloadFromForm,
  targetsFormFromUser,
  targetsPayloadFromForm,
  targetsPayloadFromUser,
  validateForm,
  validateTargetsForm,
  type ProfileForm,
  type SaveStatus,
  type SettingsUser,
  type TargetsForm,
  type TargetsPayload,
} from "@/components/dashboard/settings/profileForm";
import {
  getSettingsSectionMeta,
  type SettingsSection,
} from "@/components/dashboard/settings/settingsNav";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import {
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  type AccessibilityPreferences,
} from "@/lib/accessibilityPreferences";
import {
  MEAL_SLOT_OPTIONS,
  THEME_OPTIONS,
  type MealSlotOption,
  type ThemeOption,
} from "@/lib/profileOptions";

import { SettingsSkeleton } from "@/components/dashboard/settings/SettingsSkeleton";

const EMPTY_FORM: ProfileForm = {
  name: "",
  age: "",
  weight: "",
  height: "",
  sex: "",
  activityLevel: "",
  goals: [],
  dietPreference: [],
};

const EMPTY_TARGETS: TargetsForm = {
  mode: "recommended",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
};

function targetsSignature(payload: TargetsPayload): string {
  return JSON.stringify(payload);
}

function readLatestWeight(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

interface SettingsBootstrap {
  user: SettingsUser;
  latestWeight: number | null;
}

interface SettingsStateSnapshot {
  user: SettingsUser;
  latestWeight: number | null;
  form: ProfileForm;
  targetsForm: TargetsForm;
  savedSnapshot: string;
  savedTargetsSnapshot: string;
}

const SETTINGS_CACHE_TTL_MS = 2 * 60 * 1000;
let settingsCache: { ts: number; data: SettingsBootstrap } | null = null;
let settingsInflight: Promise<SettingsBootstrap> | null = null;

function getCachedSettingsBootstrap(): SettingsBootstrap | null {
  if (!settingsCache) return null;
  if (Date.now() - settingsCache.ts > SETTINGS_CACHE_TTL_MS) return null;
  return settingsCache.data;
}

function setCachedSettingsBootstrap(data: SettingsBootstrap): void {
  settingsCache = { ts: Date.now(), data };
}

async function fetchSettingsBootstrap(options?: {
  force?: boolean;
}): Promise<SettingsBootstrap> {
  if (!options?.force) {
    const cached = getCachedSettingsBootstrap();
    if (cached) return cached;
  }
  if (settingsInflight) return settingsInflight;

  let request: Promise<SettingsBootstrap> | null = null;
  request = (async () => {
    const res = await fetch("/api/user");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Failed to load your profile");
    }
    const bootstrap: SettingsBootstrap = {
      user: data.user as SettingsUser,
      latestWeight: readLatestWeight(data.latestWeight),
    };
    setCachedSettingsBootstrap(bootstrap);
    return bootstrap;
  })().finally(() => {
    if (settingsInflight === request) settingsInflight = null;
  });
  settingsInflight = request;
  return request;
}

function buildSettingsState(
  bootstrap: SettingsBootstrap,
): SettingsStateSnapshot {
  const loadedForm = formFromUser(bootstrap.user);
  const recommended = buildTargetPreview(loadedForm, {
    latestWeight: bootstrap.latestWeight,
  }).previewTargets;
  const loadedTargets = targetsFormFromUser(bootstrap.user, recommended);
  return {
    user: bootstrap.user,
    latestWeight: bootstrap.latestWeight,
    form: loadedForm,
    targetsForm: loadedTargets,
    savedSnapshot: JSON.stringify(payloadFromForm(loadedForm)),
    savedTargetsSnapshot: targetsSignature(
      targetsPayloadFromUser(bootstrap.user),
    ),
  };
}

export function SettingsView({ section }: { section: SettingsSection }) {
  const meta = getSettingsSectionMeta(section);
  const { openUserProfile } = useClerk();
  const { theme: activeTheme, setTheme } = useTheme();
  const {
    preferences,
    isLoading: preferencesLoading,
    updatePreferences,
  } = useUserPreferences();

  const [initialState] = useState<SettingsStateSnapshot | null>(() => {
    const cached = getCachedSettingsBootstrap();
    return cached ? buildSettingsState(cached) : null;
  });

  const [user, setUser] = useState<SettingsUser | null>(
    initialState?.user ?? null,
  );
  const [latestWeight, setLatestWeight] = useState<number | null>(
    initialState?.latestWeight ?? null,
  );
  const [form, setForm] = useState<ProfileForm>(
    initialState?.form ?? EMPTY_FORM,
  );
  const [savedSnapshot, setSavedSnapshot] = useState(
    initialState?.savedSnapshot ?? "",
  );

  const [targetsForm, setTargetsForm] = useState<TargetsForm>(
    initialState?.targetsForm ?? EMPTY_TARGETS,
  );
  const [savedTargetsSnapshot, setSavedTargetsSnapshot] = useState(
    initialState?.savedTargetsSnapshot ?? "",
  );

  const [userLoading, setUserLoading] = useState(initialState === null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [profileStatus, setProfileStatus] = useState<SaveStatus>("idle");
  const [profileError, setProfileError] = useState<string | null>(null);

  const [targetsStatus, setTargetsStatus] = useState<SaveStatus>("idle");
  const [targetsError, setTargetsError] = useState<string | null>(null);

  const [weekStartDay, setWeekStartDay] = useState(preferences.weekStartDay);
  const [prefStatus, setPrefStatus] = useState<SaveStatus>("idle");
  const [prefError, setPrefError] = useState<string | null>(null);
  const prefSaveSeq = useRef(0);
  const accessibility = useMemo<AccessibilityPreferences>(
    () => ({
      textSize: preferences.textSize,
      highContrast: preferences.highContrast,
      reduceMotion: preferences.reduceMotion,
      underlineLinks: preferences.underlineLinks,
      strongFocus: preferences.strongFocus,
    }),
    [
      preferences.textSize,
      preferences.highContrast,
      preferences.reduceMotion,
      preferences.underlineLinks,
      preferences.strongFocus,
    ],
  );

  const [mounted, setMounted] = useState(false);
  const [exportStatus, setExportStatus] = useState<SaveStatus>("idle");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setWeekStartDay(preferences.weekStartDay);
  }, [preferences.weekStartDay]);

  const loadUser = async (options?: { silent?: boolean; force?: boolean }) => {
    const silent = Boolean(options?.silent);
    if (!silent) setUserLoading(true);
    setLoadError(null);
    try {
      const bootstrap = await fetchSettingsBootstrap({
        force: options?.force ?? true,
      });
      const next = buildSettingsState(bootstrap);
      setUser(next.user);
      setLatestWeight(next.latestWeight);
      setForm(next.form);
      setTargetsForm(next.targetsForm);
      setSavedSnapshot(next.savedSnapshot);
      setSavedTargetsSnapshot(next.savedTargetsSnapshot);
      setProfileStatus("idle");
      setProfileError(null);
      setTargetsStatus("idle");
      setTargetsError(null);
    } catch (error) {
      if (!silent || !user) {
        setLoadError(
          error instanceof Error
            ? error.message
            : "Failed to load your profile",
        );
      }
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    if (initialState) return;
    void loadUser({ force: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const profilePayload = useMemo(() => payloadFromForm(form), [form]);
  const validationError = useMemo(() => validateForm(form), [form]);
  const isProfileDirty = useMemo(
    () => JSON.stringify(profilePayload) !== savedSnapshot,
    [profilePayload, savedSnapshot],
  );

  const {
    previewTargets,
    previewWeight,
    usingLatestWeighIn,
    bmi,
    hasCompleteMetrics,
  } = useMemo(
    () => buildTargetPreview(form, { latestWeight }),
    [form, latestWeight],
  );

  const targetsValidationError = useMemo(
    () => validateTargetsForm(targetsForm),
    [targetsForm],
  );
  const targetsPayload = useMemo(
    () => targetsPayloadFromForm(targetsForm),
    [targetsForm],
  );
  const isTargetsDirty = useMemo(
    () => targetsSignature(targetsPayload) !== savedTargetsSnapshot,
    [targetsPayload, savedTargetsSnapshot],
  );

  const updateForm = (patch: Partial<ProfileForm>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    if (profileStatus === "saved" || profileStatus === "error") {
      setProfileStatus("idle");
      setProfileError(null);
    }
  };

  const updateTargets = (patch: Partial<TargetsForm>) => {
    setTargetsForm((prev) => ({ ...prev, ...patch }));
    if (targetsStatus === "saved" || targetsStatus === "error") {
      setTargetsStatus("idle");
      setTargetsError(null);
    }
  };

  const handleTargetModeChange = (mode: TargetsForm["mode"]) => {
    if (mode === "custom" && targetsForm.mode === "recommended") {
      setTargetsForm({
        mode: "custom",
        calories: String(previewTargets.calories),
        protein: String(previewTargets.protein),
        carbs: String(previewTargets.carbs),
        fat: String(previewTargets.fat),
      });
    } else {
      updateTargets({ mode });
    }
    if (targetsStatus === "saved" || targetsStatus === "error") {
      setTargetsStatus("idle");
      setTargetsError(null);
    }
  };

  const handleUseRecommendedValues = () => {
    updateTargets({
      mode: "custom",
      calories: String(previewTargets.calories),
      protein: String(previewTargets.protein),
      carbs: String(previewTargets.carbs),
      fat: String(previewTargets.fat),
    });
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
      const updatedLatestWeight =
        readLatestWeight(data.latestWeight) ?? latestWeight;
      setCachedSettingsBootstrap({
        user: updatedUser,
        latestWeight: updatedLatestWeight,
      });
      setUser(updatedUser);
      setLatestWeight(updatedLatestWeight);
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

  const handleSaveTargets = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (targetsStatus === "saving" || !isTargetsDirty) return;
    if (targetsValidationError) {
      setTargetsStatus("error");
      setTargetsError(targetsValidationError);
      toast.error(targetsValidationError);
      return;
    }

    setTargetsStatus("saving");
    setTargetsError(null);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(targetsPayload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save targets");
      }
      const updatedUser = data.user as SettingsUser;
      const updatedLatestWeight =
        readLatestWeight(data.latestWeight) ?? latestWeight;
      const recommended = buildTargetPreview(formFromUser(updatedUser), {
        latestWeight: updatedLatestWeight,
      }).previewTargets;
      const updatedTargets = targetsFormFromUser(updatedUser, recommended);
      setCachedSettingsBootstrap({
        user: updatedUser,
        latestWeight: updatedLatestWeight,
      });
      setUser(updatedUser);
      setLatestWeight(updatedLatestWeight);
      setTargetsForm(updatedTargets);
      setSavedTargetsSnapshot(
        targetsSignature(targetsPayloadFromUser(updatedUser)),
      );
      setTargetsStatus("saved");
      toast.success(
        updatedTargets.mode === "custom"
          ? "Custom targets saved"
          : "Recommended targets saved",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save targets";
      setTargetsStatus("error");
      setTargetsError(message);
      toast.error(message);
    }
  };

  const savePreference = async (
    updates: Parameters<typeof updatePreferences>[0],
    options?: { successMessage?: string | null },
  ): Promise<boolean> => {
    const seq = ++prefSaveSeq.current;
    setPrefStatus("saving");
    setPrefError(null);
    const ok = await updatePreferences(updates);
    if (seq !== prefSaveSeq.current) return ok;
    if (ok) {
      setPrefStatus("saved");
      const message =
        options?.successMessage === undefined
          ? "Preferences saved"
          : options.successMessage;
      if (message) toast.success(message);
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

  const handleAccessibilityChange = (
    updates: Partial<AccessibilityPreferences>,
  ) => {
    void savePreference(updates, { successMessage: null });
  };

  const handleResetAccessibility = () => {
    void savePreference(DEFAULT_ACCESSIBILITY_PREFERENCES, {
      successMessage: "Accessibility reset to defaults",
    });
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
    "mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col overflow-hidden";

  if (userLoading) {
    return <SettingsSkeleton />;
  }

  if (loadError || !user) {
    return (
      <div className={rootClass} data-skeleton-root="settings">
        <PageHeader title={meta.title} subtitle={meta.subtitle} />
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
      <PageHeader title={meta.title} subtitle={meta.subtitle} />

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
        <BlurFade key={section} delay={0.03}>
          <div className="pb-8 pt-4">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="mb-3 -ml-2 h-9 rounded-lg px-2.5 text-xs text-muted-foreground md:hidden"
            >
              <Link href="/dashboard">
                <ArrowLeft className="size-3.5" />
                Back to app
              </Link>
            </Button>
            {section === "profile" && (
              <ProfileSection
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
            )}
            {section === "targets" && (
              <TargetsSection
                targetsForm={targetsForm}
                recommendedTargets={previewTargets}
                previewWeight={previewWeight}
                usingLatestWeighIn={usingLatestWeighIn}
                bmi={bmi}
                hasCompleteMetrics={hasCompleteMetrics}
                targetsStatus={targetsStatus}
                targetsError={targetsError}
                validationError={targetsValidationError}
                isTargetsDirty={isTargetsDirty}
                onModeChange={handleTargetModeChange}
                onUpdate={updateTargets}
                onUseRecommendedValues={handleUseRecommendedValues}
                onSubmit={(event) => void handleSaveTargets(event)}
              />
            )}
            {section === "accessibility" && (
              <AccessibilitySection
                accessibility={accessibility}
                disabled={preferencesLoading}
                status={prefStatus}
                error={prefError}
                onChange={handleAccessibilityChange}
                onReset={handleResetAccessibility}
              />
            )}
            {section === "preferences" && (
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
            )}
            {section === "miu" && <MiuSection />}
            {section === "account" && (
              <AccountSection
                email={user.email}
                exportStatus={exportStatus}
                onManageAccount={() => openUserProfile()}
                onExport={() => void handleExport()}
              />
            )}
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
