"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import SettingsLoading from "./loading";
import { useClerk } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  Loader2,
  Monitor,
  Moon,
  Save,
  Sun,
  UserCog,
} from "lucide-react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { computeTargets } from "@/lib/nutritionTargets";
import {
  ACTIVITY_LEVELS,
  DIET_PREFERENCES,
  FITNESS_GOALS,
  SEX_OPTIONS,
  THEME_OPTIONS,
  WEEK_START_DAYS,
  joinList,
  splitList,
  type ThemeOption,
} from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

const SHORT_WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEK_DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface SettingsUser {
  id: string;
  email: string;
  name: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  diet_preference: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ProfileForm {
  name: string;
  age: string;
  weight: string;
  height: string;
  sex: string;
  activityLevel: string;
  goals: string[];
  dietPreference: string[];
}

interface ProfilePayload {
  name: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  diet_preference: string | null;
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-xs outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50";

const compactInputClassName = "h-8 rounded-lg px-2.5 text-xs";

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function formFromUser(user: SettingsUser): ProfileForm {
  return {
    name: user.name ?? "",
    age: user.age != null ? String(user.age) : "",
    weight: user.weight != null ? String(user.weight) : "",
    height: user.height != null ? String(user.height) : "",
    sex: user.sex ?? "",
    activityLevel: user.activityLevel ?? "",
    goals: splitList(user.goals),
    dietPreference: splitList(user.diet_preference),
  };
}

function payloadFromForm(form: ProfileForm): ProfilePayload {
  return {
    name: form.name.trim() || null,
    age: parseOptionalNumber(form.age),
    weight: parseOptionalNumber(form.weight),
    height: parseOptionalNumber(form.height),
    sex: form.sex || null,
    activityLevel: form.activityLevel || null,
    goals: joinList(form.goals),
    diet_preference: joinList(form.dietPreference),
  };
}

function validateForm(form: ProfileForm): string | null {
  if (form.name.trim().length > 80) {
    return "Name must be 80 characters or fewer.";
  }
  const age = form.age.trim();
  if (age !== "") {
    const value = Number(age);
    if (!/^\d+$/.test(age) || value < 1 || value > 120) {
      return "Age must be a whole number between 1 and 120.";
    }
  }
  const weight = form.weight.trim();
  if (weight !== "") {
    const value = Number(weight);
    if (!Number.isFinite(value) || value < 1 || value > 500) {
      return "Weight must be between 1 and 500 kg.";
    }
  }
  const height = form.height.trim();
  if (height !== "") {
    const value = Number(height);
    if (!Number.isFinite(value) || value < 50 || value > 300) {
      return "Height must be between 50 and 300 cm.";
    }
  }
  return null;
}

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

function SectionHeading({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      {children}
    </div>
  );
}

function getInitials(name: string, email?: string) {
  const source = name.trim() || email || "Thrive";
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0] ?? "");
  return (letters.join("") || "T").toUpperCase();
}

function IdCardDropdown({
  label,
  options,
  selected,
  placeholder,
  onToggle,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  placeholder: string;
  onToggle: (option: string) => void;
}) {
  const summary = selected.length > 0 ? selected.join(", ") : placeholder;
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[11px] font-medium text-muted-foreground">
        {label}
      </p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-2.5 text-left text-xs font-medium outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
          >
            <span
              className={cn(
                "truncate",
                selected.length > 0
                  ? "text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {summary}
            </span>
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
            {label}
          </DropdownMenuLabel>
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option}
              checked={selected.includes(option)}
              onCheckedChange={() => onToggle(option)}
              onSelect={(event) => event.preventDefault()}
              className="text-[13px]"
            >
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function CardField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={htmlFor}
        className="mb-1 block text-[11px] font-medium leading-none text-muted-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function ProfileIdCard({
  form,
  email,
  updateForm,
  onToggleGoal,
  onToggleDiet,
  onSubmit,
  profileStatus,
  profileError,
  validationError,
  isProfileDirty,
}: {
  form: ProfileForm;
  email: string;
  updateForm: (patch: Partial<ProfileForm>) => void;
  onToggleGoal: (option: string) => void;
  onToggleDiet: (option: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  profileStatus: SaveStatus;
  profileError: string | null;
  validationError: string | null;
  isProfileDirty: boolean;
}) {
  const initials = getInitials(form.name, email);
  const saving = profileStatus === "saving";

  return (
    <aside
      aria-label="Profile ID card"
      className="w-full rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-0 lg:aspect-[3/4]"
    >
      <form onSubmit={onSubmit} className="flex h-full min-h-0 flex-col">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-heading text-[11px] font-semibold text-primary"
            >
              {initials}
            </span>
            <span className="truncate text-xs font-semibold text-foreground">
              Profile
            </span>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <CardField label="Display name" htmlFor="settings-name">
            <Input
              id="settings-name"
              value={form.name}
              maxLength={80}
              placeholder="Your display name"
              onChange={(e) => updateForm({ name: e.target.value })}
              className={compactInputClassName}
            />
          </CardField>

          <CardField label="Email" htmlFor="settings-email">
            <Input
              id="settings-email"
              type="email"
              value={email}
              disabled
              className={compactInputClassName}
            />
          </CardField>

          <div className="grid grid-cols-2 gap-2">
            <CardField label="Age" htmlFor="settings-age">
              <Input
                id="settings-age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                value={form.age}
                placeholder="25"
                onChange={(e) => updateForm({ age: e.target.value })}
                className={compactInputClassName}
              />
            </CardField>
            <CardField label="Sex" htmlFor="settings-sex">
              <select
                id="settings-sex"
                className={selectClassName}
                value={form.sex}
                onChange={(e) => updateForm({ sex: e.target.value })}
              >
                <option value="">Not set</option>
                {SEX_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </CardField>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <CardField label="Starting weight (kg)" htmlFor="settings-weight">
              <Input
                id="settings-weight"
                type="number"
                inputMode="decimal"
                min={1}
                max={500}
                step="0.1"
                value={form.weight}
                placeholder="70"
                onChange={(e) => updateForm({ weight: e.target.value })}
                className={compactInputClassName}
              />
            </CardField>
            <CardField label="Height (cm)" htmlFor="settings-height">
              <Input
                id="settings-height"
                type="number"
                inputMode="decimal"
                min={50}
                max={300}
                step="0.1"
                value={form.height}
                placeholder="175"
                onChange={(e) => updateForm({ height: e.target.value })}
                className={compactInputClassName}
              />
            </CardField>
          </div>

          <CardField label="Activity level" htmlFor="settings-activity">
            <select
              id="settings-activity"
              className={selectClassName}
              value={form.activityLevel}
              onChange={(e) => updateForm({ activityLevel: e.target.value })}
            >
              <option value="">Not set</option>
              {ACTIVITY_LEVELS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </CardField>

          <IdCardDropdown
            label="Fitness goals"
            options={FITNESS_GOALS}
            selected={form.goals}
            placeholder="Select goals"
            onToggle={onToggleGoal}
          />
          <IdCardDropdown
            label="Diet preference"
            options={DIET_PREFERENCES}
            selected={form.dietPreference}
            placeholder="Select diet"
            onToggle={onToggleDiet}
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <div className="min-w-0 flex-1" aria-live="polite">
            {profileStatus === "idle" ? (
              validationError ? (
                <span className="line-clamp-2 text-[11px] leading-tight text-destructive">
                  {validationError}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      isProfileDirty ? "bg-amber-500" : "bg-emerald-500/70",
                    )}
                  />
                  <span className="truncate">
                    {isProfileDirty ? "Unsaved changes" : "All changes saved"}
                  </span>
                </span>
              )
            ) : (
              <StatusMessage
                status={profileStatus}
                error={profileError}
                savedText="Profile saved"
              />
            )}
          </div>
          <Button
            type="submit"
            size="sm"
            disabled={
              saving || !isProfileDirty || !!validationError
            }
            className="h-8 shrink-0 gap-1.5 rounded-lg px-3 text-xs font-semibold"
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Save
          </Button>
        </div>
      </form>
    </aside>
  );
}

function StatusMessage({
  status,
  error,
  savedText = "Saved",
}: {
  status: SaveStatus;
  error?: string | null;
  savedText?: string;
}) {
  if (status === "saving") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        aria-live="polite"
        className="flex items-center gap-1.5 text-[13px] text-muted-foreground"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Saving…
      </motion.span>
    );
  }
  if (status === "saved") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        aria-live="polite"
        className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-600 dark:text-emerald-400"
      >
        <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500/15">
          <Check className="h-3 w-3" strokeWidth={2.5} />
        </span>
        {savedText}
      </motion.span>
    );
  }
  if (status === "error") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        role="alert"
        className="flex items-center gap-1.5 text-[13px] text-destructive"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        {error || "Something went wrong"}
      </motion.span>
    );
  }
  return null;
}

function SegmentedControl<T extends string | number>({
  labelId,
  value,
  options,
  disabled,
  onChange,
  className,
}: {
  labelId: string;
  value: T;
  options: {
    value: T;
    label: string;
    title?: string;
    icon?: React.ReactNode;
  }[];
  disabled?: boolean;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn(
        "grid gap-1 rounded-xl border border-border/70 bg-muted/40 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={String(option.value)}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            title={option.title ?? option.label}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex h-8 items-center justify-center rounded-lg px-2 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
            )}
          >
            <span className="relative z-10 flex items-center justify-center gap-1.5">
              {option.icon}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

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

  const previewTargets = useMemo(
    () =>
      computeTargets({
        age: parseOptionalNumber(form.age),
        weight: parseOptionalNumber(form.weight),
        height: parseOptionalNumber(form.height),
        sex: form.sex || null,
        activityLevel: form.activityLevel || null,
        goals: joinList(form.goals),
      }),
    [form],
  );

  const previewWeight = parseOptionalNumber(form.weight);
  const previewHeight = parseOptionalNumber(form.height);
  const hasCompleteMetrics =
    (parseOptionalNumber(form.age) ?? 0) > 0 &&
    (previewWeight ?? 0) > 0 &&
    (previewHeight ?? 0) > 0;
  const bmi =
    previewWeight && previewHeight && previewHeight >= 50
      ? previewWeight / Math.pow(previewHeight / 100, 2)
      : null;

  const proteinCalories = previewTargets.protein * 4;
  const carbCalories = previewTargets.carbs * 4;
  const fatCalories = previewTargets.fat * 9;
  const macroCalories = proteinCalories + carbCalories + fatCalories || 1;
  const proteinPct = (proteinCalories / macroCalories) * 100;
  const carbPct = (carbCalories / macroCalories) * 100;
  const fatPct = (fatCalories / macroCalories) * 100;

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
    } catch (error) {
      setProfileStatus("error");
      setProfileError(
        error instanceof Error ? error.message : "Failed to save profile",
      );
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
    } else {
      setPrefStatus("error");
      setPrefError("Failed to save");
    }
    return ok;
  };

  const handleWeekStartChange = async (value: number) => {
    const previous = weekStartDay;
    setWeekStartDay(value);
    const ok = await savePreference({ weekStartDay: value });
    if (!ok) setWeekStartDay(previous);
  };

  const handleThemeChange = async (value: string) => {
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
    } catch {
      setExportStatus("error");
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

  const rootClass = "mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col overflow-hidden";

  if (userLoading) {
    return <SettingsLoading />;
  }

  if (loadError || !user) {
    return (
      <div className={rootClass}>
        <div className="shrink-0 border-b border-border/60 pb-4">
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Settings
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 py-5 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1">
            {loadError || "Could not load your settings."}
          </span>
          <Button
            size="sm"
            variant="outline"
            className="h-9 rounded-lg px-4"
            onClick={() => void loadUser()}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass}>
      {/* Header */}
      <header className="shrink-0 border-b border-border/60 pb-4">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Settings
        </h1>
      </header>

      {/* Content */}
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
              {/* Daily target */}
              <section className="pb-6">
                <SectionHeading title="Daily target" />
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Calories
                      </p>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <NumberTicker
                          value={previewTargets.calories}
                          className="inline-block font-heading text-4xl font-semibold leading-none tracking-tight text-foreground"
                        />
                        <span className="text-sm text-muted-foreground">
                          kcal
                        </span>
                        {!hasCompleteMetrics && (
                          <span className="text-xs text-muted-foreground">
                            · default
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-6 sm:gap-8">
                      {[
                        {
                          label: "Protein",
                          value: previewTargets.protein,
                          dot: "bg-primary",
                        },
                        {
                          label: "Carbs",
                          value: previewTargets.carbs,
                          dot: "bg-sky-500",
                        },
                        {
                          label: "Fat",
                          value: previewTargets.fat,
                          dot: "bg-amber-500",
                        },
                      ].map((macro) => (
                        <div key={macro.label}>
                          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <span
                              aria-hidden="true"
                              className={cn("size-1.5 rounded-full", macro.dot)}
                            />
                            {macro.label}
                          </p>
                          <p className="mt-1 text-lg font-semibold tabular-nums leading-none text-foreground">
                            <NumberTicker value={macro.value} />
                            <span className="ml-0.5 text-xs font-medium text-muted-foreground">
                              g
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
                    <span
                      className="h-full bg-primary transition-[width] duration-500 ease-out"
                      style={{ width: `${proteinPct}%` }}
                    />
                    <span
                      className="h-full bg-sky-500 transition-[width] duration-500 ease-out"
                      style={{ width: `${carbPct}%` }}
                    />
                    <span
                      className="h-full bg-amber-500 transition-[width] duration-500 ease-out"
                      style={{ width: `${fatPct}%` }}
                    />
                  </div>

                  <p className="text-xs tabular-nums text-muted-foreground">
                    BMI{" "}
                    {bmi != null ? (
                      <>
                        <strong className="font-semibold text-foreground">
                          {bmi.toFixed(1)}
                        </strong>{" "}
                        · {bmiCategory(bmi)}
                      </>
                    ) : (
                      "—"
                    )}
                  </p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Your latest weigh-in overrides starting weight for daily
                    targets. This profile weight is used until you log one in
                    Progress.
                  </p>
                </div>
              </section>

              {/* Planner & appearance */}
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
                      onChange={(value) => void handleWeekStartChange(value)}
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
                      onChange={(value) => void handleThemeChange(value)}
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
                          description:
                            "Evening meal nudge and weekly weigh-in check.",
                        },
                      ] as const
                    ).map((item) => {
                      const enabled = preferences[item.key];
                      return (
                        <div
                          key={item.key}
                          className="flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-foreground">
                              {item.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={item.label}
                            disabled={preferencesLoading}
                            onClick={() =>
                              void handleToggleEmailPreference(item.key)
                            }
                            className={cn(
                              "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                              enabled ? "bg-primary" : "bg-muted",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "block size-5 rounded-full bg-background shadow-sm transition-transform duration-200",
                                enabled ? "translate-x-5" : "translate-x-0.5",
                              )}
                            />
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
                      Detected from your browser. Used to schedule reminders
                      and the weekly recap.
                    </p>
                  </div>
                </div>
              </section>

              {/* Account & data */}
              <section className="pt-6">
                <SectionHeading title="Account & data" />
                <div className="flex min-w-0 flex-wrap items-start gap-x-8 gap-y-4">
                  <div className="flex flex-col items-start gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg px-4"
                      onClick={() => openUserProfile()}
                    >
                      <UserCog className="h-4 w-4" />
                      Manage account
                    </Button>
                    <p className="max-w-[260px] truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg px-4"
                      onClick={() => void handleExport()}
                      disabled={exportStatus === "saving"}
                    >
                      {exportStatus === "saving" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Export data
                    </Button>
                  </div>

                  {exportStatus !== "idle" && (
                    <div className="self-center">
                      <StatusMessage
                        status={exportStatus}
                        error="Export failed"
                        savedText="Downloaded"
                      />
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
