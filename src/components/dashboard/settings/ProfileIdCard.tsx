"use client";

import type { FormEvent } from "react";
import { ChevronDown, Loader2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  ACTIVITY_LEVELS,
  DIET_PREFERENCES,
  FITNESS_GOALS,
  SEX_OPTIONS,
} from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

import { StatusMessage } from "./StatusMessage";
import type { ProfileForm, SaveStatus } from "./profileForm";

const selectClassName =
  "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-xs outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50 sm:h-8";

const compactInputClassName = "h-10 rounded-lg px-2.5 text-xs sm:h-8";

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
            aria-label={`${label}: ${summary}`}
            className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-2.5 text-left text-xs font-medium outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 sm:h-8"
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
              className="min-h-10 py-2 text-[13px] sm:min-h-0 sm:py-2"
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

export function ProfileIdCard({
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
            disabled={saving || !isProfileDirty || !!validationError}
            className="h-10 shrink-0 gap-1.5 rounded-lg px-3 text-xs font-semibold sm:h-8"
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
