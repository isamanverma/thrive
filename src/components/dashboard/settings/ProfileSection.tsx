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
  "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50";

const inputClassName = "h-10 rounded-lg px-3 text-sm";

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-medium text-muted-foreground"
      >
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

function MultiSelectField({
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
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">
        {label}
      </p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`${label}: ${summary}`}
            className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-left text-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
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
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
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
              className="min-h-10 py-2 text-[13px]"
            >
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function FormBlock({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-4 px-5 py-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6 sm:px-6">
      <div>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </div>
  );
}

export function ProfileSection({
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
  const saving = profileStatus === "saving";

  return (
    <form
      onSubmit={onSubmit}
      className="overflow-hidden rounded-2xl border border-border/70 bg-card"
    >
      <FormBlock
        title="Personal details"
        description="How you appear in Thrive and how we reach you."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display name" htmlFor="settings-name">
            <Input
              id="settings-name"
              value={form.name}
              maxLength={80}
              placeholder="Your display name"
              onChange={(e) => updateForm({ name: e.target.value })}
              className={inputClassName}
            />
          </Field>
          <Field label="Email" htmlFor="settings-email" hint="Managed by your account.">
            <Input
              id="settings-email"
              type="email"
              value={email}
              disabled
              className={inputClassName}
            />
          </Field>
        </div>
      </FormBlock>

      <div className="border-t border-border/60">
        <FormBlock
          title="Body metrics"
          description="Used to estimate your daily targets. Your latest weigh-in still takes priority."
        >
          <div className="grid grid-cols-2 gap-4">
            <Field label="Age" htmlFor="settings-age">
              <Input
                id="settings-age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                value={form.age}
                placeholder="25"
                onChange={(e) => updateForm({ age: e.target.value })}
                className={inputClassName}
              />
            </Field>
            <Field label="Sex" htmlFor="settings-sex">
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
            </Field>
            <Field label="Starting weight" htmlFor="settings-weight">
              <div className="relative">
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
                  className={cn(inputClassName, "pr-9")}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                  kg
                </span>
              </div>
            </Field>
            <Field label="Height" htmlFor="settings-height">
              <div className="relative">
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
                  className={cn(inputClassName, "pr-9")}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                  cm
                </span>
              </div>
            </Field>
          </div>
        </FormBlock>
      </div>

      <div className="border-t border-border/60">
        <FormBlock
          title="Activity & goals"
          description="Shapes target estimates and the meals we suggest."
        >
          <Field label="Activity level" htmlFor="settings-activity">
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
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <MultiSelectField
              label="Fitness goals"
              options={FITNESS_GOALS}
              selected={form.goals}
              placeholder="Select goals"
              onToggle={onToggleGoal}
            />
            <MultiSelectField
              label="Diet preference"
              options={DIET_PREFERENCES}
              selected={form.dietPreference}
              placeholder="Select diet"
              onToggle={onToggleDiet}
            />
          </div>
        </FormBlock>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-5 py-3.5 sm:px-6">
        <div className="min-w-0 flex-1" aria-live="polite">
          {profileStatus === "idle" ? (
            validationError ? (
              <span className="text-xs text-destructive">
                {validationError}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    isProfileDirty ? "bg-amber-500" : "bg-emerald-500/70",
                  )}
                />
                {isProfileDirty ? "Unsaved changes" : "All changes saved"}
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
          className="h-10 shrink-0 gap-1.5 rounded-lg px-4 text-sm font-semibold"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Save profile
        </Button>
      </div>
    </form>
  );
}
