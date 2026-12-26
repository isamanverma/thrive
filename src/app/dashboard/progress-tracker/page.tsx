import {
  Award,
  Droplets,
  Dumbbell,
  Flame,
  TrendingDown,
  Trophy,
  UtensilsCrossed,
} from "lucide-react";

import { cn } from "@/lib/utils";

const weightPoints = [
  { label: "W1", value: 71.0 },
  { label: "W2", value: 70.8 },
  { label: "W3", value: 70.4 },
  { label: "W4", value: 70.1 },
  { label: "W5", value: 69.6 },
  { label: "W6", value: 69.3 },
  { label: "W7", value: 68.9 },
  { label: "W8", value: 68.5 },
];

const startWeight = weightPoints[0].value;
const currentWeight = weightPoints[weightPoints.length - 1].value;
const goalWeight = 66.0;
const weightLost = startWeight - currentWeight;
const totalToLose = startWeight - goalWeight;
const goalProgress = Math.round((weightLost / totalToLose) * 100);

const chart = {
  width: 840,
  height: 120,
  padX: 12,
  padTop: 10,
  padBottom: 10,
  min: 67.5,
  max: 71.5,
};

const chartX = (index: number) =>
  chart.padX +
  (index / (weightPoints.length - 1)) * (chart.width - chart.padX * 2);

const chartY = (value: number) =>
  chart.padTop +
  ((chart.max - value) / (chart.max - chart.min)) *
    (chart.height - chart.padTop - chart.padBottom);

const linePath = weightPoints
  .map(
    (point, index) =>
      `${index === 0 ? "M" : "L"} ${chartX(index).toFixed(1)} ${chartY(
        point.value,
      ).toFixed(1)}`,
  )
  .join(" ");

const areaPath = `${linePath} L ${chartX(weightPoints.length - 1).toFixed(
  1,
)} ${(chart.height - chart.padBottom).toFixed(1)} L ${chartX(0).toFixed(
  1,
)} ${(chart.height - chart.padBottom).toFixed(1)} Z`;

const nutrition = [
  {
    label: "Calories",
    value: 1850,
    target: 2000,
    unit: "kcal",
    barClass: "bg-primary",
  },
  {
    label: "Protein",
    value: 85,
    target: 100,
    unit: "g",
    barClass: "bg-sky-500",
  },
  {
    label: "Carbs",
    value: 180,
    target: 200,
    unit: "g",
    barClass: "bg-amber-500",
  },
  {
    label: "Fat",
    value: 45,
    target: 60,
    unit: "g",
    barClass: "bg-rose-500",
  },
];

const macros = nutrition.slice(1);
const caloriePct = Math.round((nutrition[0].value / nutrition[0].target) * 100);

const habits = [
  {
    label: "Water",
    value: 6,
    target: 8,
    unit: "glasses",
    icon: Droplets,
    iconClass: "text-cyan-600 dark:text-cyan-400",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Balanced meals",
    value: 2,
    target: 3,
    unit: "meals",
    icon: UtensilsCrossed,
    iconClass: "text-primary",
    dotClass: "bg-primary",
  },
];

const restDays = new Set([5, 18]);
const activityDays = Array.from({ length: 30 }, (_, index) => ({
  day: index + 1,
  active: !restDays.has(index),
}));

const milestones = [
  {
    title: "7-Day Streak",
    description: "Completed daily nutrition goals",
    icon: Flame,
    iconClass: "text-emerald-600 dark:text-emerald-400",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    isNew: true,
  },
  {
    title: "First 2 kg Down",
    description: "Reached your first weight milestone",
    icon: TrendingDown,
    iconClass: "text-sky-600 dark:text-sky-400",
    badgeClass: "",
    isNew: false,
  },
  {
    title: "Recipe Explorer",
    description: "Tried 10 new healthy recipes",
    icon: Trophy,
    iconClass: "text-primary",
    badgeClass: "",
    isNew: false,
  },
];

export default function ProgressTrackerPage() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border/60 pb-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Progress
        </h1>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-[11px] font-medium text-muted-foreground">
          Last 8 weeks
        </span>
      </header>

      {/* Content */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden overscroll-contain pb-2 pt-4 lg:gap-3 lg:overflow-hidden">
        {/* Weight journey */}
        <section className="shrink-0 rounded-2xl border border-border/70 bg-card">
          <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Weight
                  </span>
                  <span className="font-heading text-3xl font-semibold tracking-tight">
                    {currentWeight.toFixed(1)}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    kg
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  <TrendingDown className="size-3.5" />
                  -{weightLost.toFixed(1)} kg since start
                </span>
              </div>

              <svg
                viewBox={`0 0 ${chart.width} ${chart.height}`}
                className="mt-2.5 h-auto w-full overflow-visible"
                role="img"
                aria-label={`Weight trend from ${startWeight.toFixed(1)} kilograms to ${currentWeight.toFixed(1)} kilograms over eight weeks`}
              >
                <defs>
                  <linearGradient id="weight-area" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--primary)"
                      stopOpacity="0.16"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--primary)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                {[71, 70, 69, 68].map((tick) => (
                  <line
                    key={tick}
                    x1={chart.padX}
                    x2={chart.width - chart.padX}
                    y1={chartY(tick)}
                    y2={chartY(tick)}
                    stroke="var(--border)"
                    strokeDasharray="3 6"
                    strokeWidth="1"
                  />
                ))}

                <path d={areaPath} fill="url(#weight-area)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {weightPoints.map((point, index) => {
                  const isLast = index === weightPoints.length - 1;
                  return (
                    <g key={point.label}>
                      {isLast && (
                        <circle
                          cx={chartX(index)}
                          cy={chartY(point.value)}
                          r="9"
                          fill="var(--primary)"
                          opacity="0.14"
                        />
                      )}
                      <circle
                        cx={chartX(index)}
                        cy={chartY(point.value)}
                        r={isLast ? 4 : 2.75}
                        fill={isLast ? "var(--primary)" : "var(--background)"}
                        stroke="var(--primary)"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="mt-1 flex justify-between px-0.5 text-[10px] font-medium text-muted-foreground">
                {weightPoints.map((point) => (
                  <span key={point.label}>{point.label}</span>
                ))}
              </div>
            </div>

            {/* Goal summary */}
            <div className="flex flex-col justify-between gap-2.5 border-t border-border/60 pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-heading text-base font-semibold tracking-tight">
                  Lose 5 kg
                </p>
                <span className="text-[11px] text-muted-foreground">
                  Goal {goalWeight.toFixed(1)} kg
                </span>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-2xl font-semibold tracking-tight text-primary">
                    {goalProgress}%
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    of the way there
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                  <span>{startWeight.toFixed(1)} kg start</span>
                  <span>{goalWeight.toFixed(1)} kg goal</span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-muted/40 px-2.5 py-1.5">
                <span className="text-[11px] text-muted-foreground">
                  Still to lose
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {(currentWeight - goalWeight).toFixed(1)} kg
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Consistency + nutrition */}
        <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Consistency
                </span>
                <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
                  28 active days
                </h2>
                <span className="hidden text-[11px] text-muted-foreground sm:inline">
                  last 30 days
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <Flame className="size-3.5" />
                7-day streak
              </span>
            </div>

            <div className="mt-3 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
              <div
                className="grid w-fit grid-cols-10 gap-1.5"
                role="img"
                aria-label="Activity over the last 30 days: 28 active days and 2 rest days"
              >
                {activityDays.map((day) => (
                  <span
                    key={day.day}
                    className={cn(
                      "size-3 rounded-full",
                      day.active ? "bg-primary/80" : "bg-muted",
                    )}
                  />
                ))}
              </div>

              <div className="border-t border-border/60 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <Dumbbell className="size-4 text-sky-600 dark:text-sky-400" />
                    Workouts
                  </span>
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">
                    4 of 5
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-4/5 rounded-full bg-sky-500" />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  1 session left this week
                </p>
              </div>
            </div>
          </section>

          <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Nutrition
                </span>
                <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
                  Today&apos;s fuel
                </h2>
              </div>
              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium tabular-nums text-primary">
                {caloriePct}% of goal
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="font-heading text-2xl font-semibold tracking-tight">
                {nutrition[0].value.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                / {nutrition[0].target.toLocaleString()} kcal
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${caloriePct}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3 border-t border-border/60 pt-3">
              {macros.map((macro) => (
                <div key={macro.label} className="min-w-0">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {macro.label}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {macro.value}
                    <span className="text-[11px] font-normal text-muted-foreground">
                      /{macro.target}
                      {macro.unit}
                    </span>
                  </p>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", macro.barClass)}
                      style={{
                        width: `${Math.round((macro.value / macro.target) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Habits + milestones */}
        <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
            <div className="flex items-baseline gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Habits
              </span>
              <h2 className="font-heading text-lg font-semibold tracking-tight">
                Today
              </h2>
            </div>

            <div className="mt-3 divide-y divide-border/60">
              {habits.map((habit) => {
                const Icon = habit.icon;
                return (
                  <div key={habit.label} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <Icon className={cn("size-4", habit.iconClass)} />
                        {habit.label}
                      </span>
                      <span className="text-xs font-medium tabular-nums text-muted-foreground">
                        {habit.value} of {habit.target} {habit.unit}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      {Array.from({ length: habit.target }, (_, index) => (
                        <span
                          key={index}
                          className={cn(
                            "h-1.5 flex-1 rounded-full",
                            index < habit.value ? habit.dotClass : "bg-muted",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Milestones
                </span>
                <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
                  Recently earned
                </h2>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                <Award className="size-3" />
                Next: 5 kg down
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {milestones.map((milestone) => {
                const Icon = milestone.icon;
                return (
                  <div
                    key={milestone.title}
                    className="min-w-0 rounded-xl border border-border/60 p-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/60",
                          milestone.iconClass,
                        )}
                      >
                        <Icon className="size-3.5" />
                      </span>
                      <h3 className="truncate text-xs font-semibold">
                        {milestone.title}
                      </h3>
                      {milestone.isNew && (
                        <span
                          className={cn(
                            "ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
                            milestone.badgeClass,
                          )}
                        >
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                      {milestone.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
