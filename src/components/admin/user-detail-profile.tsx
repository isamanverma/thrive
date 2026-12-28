import {
  AdminPanel,
  AdminPanelBody,
  AdminPanelHeader,
} from "@/components/admin/admin-panel";
import { StatusPill } from "@/components/admin/badges";
import { CopyButton } from "@/components/admin/copy-button";
import {
  formatUtcDateTime,
  formatUtcDate,
} from "@/lib/admin/format";
import type { AdminUserDetail } from "@/lib/admin/users";
import { formatNumber, formatWeightKg } from "@/lib/format";
import { MACRO_COLORS, type MacroColorKey } from "@/lib/macroColors";
import {
  MEAL_SLOT_LABELS,
  WEEK_START_DAYS,
  normalizeMealSlots,
} from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

function Field({
  label,
  children,
  mono = false,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 break-words text-sm text-foreground",
          mono && "font-mono text-xs",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

function orDash(value: string | null | undefined): string {
  const text = value?.trim();
  return text ? text : "—";
}

export function UserProfilePanel({ detail }: { detail: AdminUserDetail }) {
  const { user } = detail;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Profile"
        description="Stored account details and body metrics."
      />
      <AdminPanelBody>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <Field label="Name">{orDash(user.name)}</Field>
          <Field label="Email">{user.email}</Field>
          <Field label="Sex">{orDash(user.sex)}</Field>
          <Field label="Age">
            {user.age != null ? `${formatNumber(user.age)} yrs` : "—"}
          </Field>
          <Field label="Height">
            {user.height != null ? `${formatNumber(user.height)} cm` : "—"}
          </Field>
          <Field label="Starting weight">
            {formatWeightKg(user.weight)}
          </Field>
          <Field label="Activity level">{orDash(user.activityLevel)}</Field>
          <Field label="Diet preference">{orDash(user.diet_preference)}</Field>
          <Field label="Goals">{orDash(user.goals)}</Field>
          <Field label="Joined">{formatUtcDate(user.createdAt)}</Field>
        </dl>
      </AdminPanelBody>
    </AdminPanel>
  );
}

const TARGET_CELLS: Array<{
  key: MacroColorKey;
  label: string;
  unit: string;
}> = [
  { key: "calories", label: "Calories", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "carbs", label: "Carbs", unit: "g" },
  { key: "fat", label: "Fat", unit: "g" },
];

export function UserTargetsPanel({ detail }: { detail: AdminUserDetail }) {
  const { targets } = detail;
  const { active, recommended } = targets;
  const custom = targets.mode === "custom";
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Daily targets"
        description="Active goals and the weight used to compute them."
        action={
          <StatusPill tone={custom ? "accent" : "neutral"}>
            {custom ? "Custom targets" : "Recommended"}
          </StatusPill>
        }
      />
      <AdminPanelBody className="space-y-3">
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TARGET_CELLS.map((cell) => {
            const token = MACRO_COLORS[cell.key];
            return (
              <div
                key={cell.key}
                className={cn(
                  "rounded-xl border p-2.5",
                  token.border,
                  token.softBg,
                )}
              >
                <dt
                  className={cn(
                    "flex items-center gap-1.5 text-[11px] font-medium",
                    token.text,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full", token.bg)}
                  />
                  {cell.label}
                </dt>
                <dd className="mt-1 font-heading text-base font-semibold tabular-nums text-foreground">
                  {formatNumber(active[cell.key])}
                  <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">
                    {cell.unit}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Effective weight:{" "}
          <span className="font-medium text-foreground">
            {targets.effectiveWeight != null
              ? formatWeightKg(targets.effectiveWeight)
              : "—"}
          </span>{" "}
          (latest weigh-in, fallback starting weight).
        </p>
        {custom ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Recommended from profile would be{" "}
            <span className="text-foreground">
              {formatNumber(recommended.calories)} kcal ·{" "}
              {formatNumber(recommended.protein)} g protein ·{" "}
              {formatNumber(recommended.carbs)} g carbs ·{" "}
              {formatNumber(recommended.fat)} g fat
            </span>
            .
          </p>
        ) : null}
      </AdminPanelBody>
    </AdminPanel>
  );
}

export function UserPreferencesPanel({ detail }: { detail: AdminUserDetail }) {
  const prefs = detail.preferences;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Preferences"
        description="Appearance, planner, timezone and email toggles."
      />
      <AdminPanelBody>
        {!prefs ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            No preference row yet — defaults apply: Monday week start, 7-day
            planner, system theme, UTC timezone, weekly recap and reminder
            emails enabled.
          </p>
        ) : (
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label="Timezone">{prefs.timezone || "UTC"}</Field>
            <Field label="Planner window">
              {formatNumber(prefs.dayCount)} days
            </Field>
            <Field label="Week starts">
              {WEEK_START_DAYS.find((day) => day.value === prefs.weekStartDay)
                ?.label ?? "Monday"}
            </Field>
            <Field label="Theme">
              {prefs.theme
                ? prefs.theme.charAt(0).toUpperCase() + prefs.theme.slice(1)
                : "System"}
            </Field>
            <Field label="Meal slots">
              {normalizeMealSlots(prefs.mealSlots)
                .map((slot) => MEAL_SLOT_LABELS[slot])
                .join(", ")}
            </Field>
            <Field label="Email toggles">
              <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <StatusPill tone={prefs.emailRecap ? "good" : "neutral"}>
                  Weekly recap {prefs.emailRecap ? "on" : "off"}
                </StatusPill>
                <StatusPill tone={prefs.emailReminders ? "good" : "neutral"}>
                  Reminders {prefs.emailReminders ? "on" : "off"}
                </StatusPill>
              </span>
            </Field>
            <Field label="Preferences updated">
              {formatUtcDateTime(prefs.updatedAt)}
            </Field>
          </dl>
        )}
      </AdminPanelBody>
    </AdminPanel>
  );
}

function IdentifierRow({
  label,
  value,
  copyLabel,
}: {
  label: string;
  value: string;
  copyLabel: string;
}) {
  return (
    <div className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-muted/25 px-3 py-2">
      <div className="min-w-0">
        <dt className="text-[11px] text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 break-all font-mono text-[11px] text-foreground">
          {value}
        </dd>
      </div>
      <CopyButton value={value} label={copyLabel} />
    </div>
  );
}

export function UserIdentifiersPanel({ detail }: { detail: AdminUserDetail }) {
  const { user, counts } = detail;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Identifiers"
        description="Internal, Clerk and record metadata for support."
      />
      <AdminPanelBody className="space-y-2">
        <dl className="space-y-2">
          <IdentifierRow
            label="Thrive user ID"
            value={user.id}
            copyLabel="Copy user ID"
          />
          <IdentifierRow
            label="Clerk user ID"
            value={user.clerkId}
            copyLabel="Copy Clerk ID"
          />
        </dl>
        <dl className="grid gap-x-6 gap-y-3 pt-1 sm:grid-cols-2">
          <Field label="Account created">
            {formatUtcDateTime(user.createdAt)}
          </Field>
          <Field label="Last profile update">
            {formatUtcDateTime(user.updatedAt)}
          </Field>
          <Field label="App log entries">
            {formatNumber(counts.appLogs)}
          </Field>
          <Field label="Exercise plans">
            {formatNumber(counts.exercisePlans)}
          </Field>
        </dl>
      </AdminPanelBody>
    </AdminPanel>
  );
}
