"use client";

import { useState, useEffect } from "react";
import type { DailyStats, WeeklyMeals } from "./types";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { AlertTriangle, CheckCircle2, Lightbulb } from "lucide-react";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { BlurFade } from "@/components/magicui/blur-fade";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { WeeklyMacroChart } from "./WeeklyMacroChart";
import { cn } from "@/lib/utils";

interface NutritionSummaryProps {
  stats: DailyStats;
  weeklyMeals: WeeklyMeals;
  currentDayIndex: number;
}

const MACRO_TARGETS = {
  protein: 150,
  carbs: 250,
  fat: 65,
};

type MacroStatus = "good" | "low" | "high" | "full" | "critical";

function getMacroStatus(pct: number): MacroStatus {
  if (pct >= 95) return "full";
  if (pct >= 70) return "good";
  if (pct >= 40) return "low";
  return "critical";
}

const statusConfig: Record<
  MacroStatus,
  { indicator: string; label: string; color: string }
> = {
  full: {
    indicator: "⚠",
    label: "full",
    color: "text-amber-500 dark:text-amber-400",
  },
  good: {
    indicator: "✓",
    label: "good",
    color: "text-emerald-500 dark:text-emerald-400",
  },
  low: {
    indicator: "↓",
    label: "low",
    color: "text-sky-500 dark:text-sky-400",
  },
  high: {
    indicator: "↑",
    label: "high",
    color: "text-amber-500 dark:text-amber-400",
  },
  critical: {
    indicator: "↓↓",
    label: "very low",
    color: "text-red-500 dark:text-red-400",
  },
};

const headlineStyles = {
  good: {
    accent: "text-emerald-600 dark:text-emerald-400",
    ring: "text-emerald-600 dark:text-emerald-400",
  },
  warning: {
    accent: "text-amber-600 dark:text-amber-400",
    ring: "text-amber-500 dark:text-amber-400",
  },
  over: {
    accent: "text-red-600 dark:text-red-400",
    ring: "text-red-500 dark:text-red-400",
  },
} as const;

const insightStyles = {
  warn: {
    border: "border-amber-500/50",
    title: "text-amber-700 dark:text-amber-300",
    icon: "text-amber-600 dark:text-amber-400",
    Icon: AlertTriangle,
  },
  good: {
    border: "border-emerald-500/50",
    title: "text-emerald-700 dark:text-emerald-300",
    icon: "text-emerald-600 dark:text-emerald-400",
    Icon: CheckCircle2,
  },
  info: {
    border: "border-sky-500/50",
    title: "text-sky-700 dark:text-sky-300",
    icon: "text-sky-600 dark:text-sky-400",
    Icon: Lightbulb,
  },
} as const;

const radarChartConfig = {
  value: {
    label: "Intake",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

function CalorieRing({
  value,
  colorClass,
}: {
  value: number;
  colorClass: string;
}) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative size-[68px] shrink-0">
      <svg viewBox="0 0 68 68" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          strokeWidth="6"
          className="stroke-muted"
        />
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            "stroke-current transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none",
            colorClass,
          )}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-foreground">
        {Math.round(clamped)}
        <span className="text-[8px] font-medium text-muted-foreground">%</span>
      </span>
    </div>
  );
}

function MacroBar({
  label,
  value,
  target,
  color,
}: {
  label: string;
  value: number;
  target: number;
  color: string;
}) {
  const pct = Math.round((value / target) * 100);
  const status = getMacroStatus(pct);
  const config = statusConfig[status];
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(Math.min(100, pct)), 80);
    return () => clearTimeout(timer);
  }, [pct]);

  return (
    <div
      className="flex items-center gap-2.5 py-1"
      title={`${label}: ${value}g of ${target}g (${pct}%)`}
    >
      <span className="w-[52px] shrink-0 text-[11px] font-medium text-muted-foreground">
        {label}
      </span>
      <div
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`${label} intake`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.max(0, Math.min(100, pct))}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out motion-reduce:transition-none",
            color,
          )}
          style={{ width: `${width}%` }}
        />
      </div>
      <span className="flex w-[74px] shrink-0 items-center justify-end gap-1 text-right text-[11px] tabular-nums">
        <NumberTicker
          value={value}
          decimalPlaces={Number.isInteger(value) ? 0 : 1}
          className="text-[11px] font-semibold tracking-normal text-foreground"
        />
        <span className="text-muted-foreground">g</span>
        <span
          className={cn("w-3 text-[10px] font-semibold", config.color)}
          aria-label={config.label}
          title={config.label}
        >
          {config.indicator}
        </span>
      </span>
    </div>
  );
}

function getStatusHeadline(stats: DailyStats): {
  text: string;
  variant: "good" | "warning" | "over";
} {
  const targets = stats.targets;
  const caloriePct = stats.totalCalories / targets.calories;
  const proteinPct = stats.protein / targets.protein;
  const remaining = stats.caloriesLeft;

  if (remaining <= 0) {
    return { text: "Over Target", variant: "over" };
  }
  if (caloriePct >= 0.85 && proteinPct >= 0.7) {
    return { text: "On Track Today", variant: "good" };
  }
  if (caloriePct < 0.3) {
    return { text: "Just Getting Started", variant: "warning" };
  }
  if (proteinPct < 0.4) {
    return { text: "Needs More Protein", variant: "warning" };
  }
  return { text: "On Track Today", variant: "good" };
}

function getInsight(stats: DailyStats): {
  title: string;
  body: string;
  action: string;
  type: "warn" | "good" | "info";
} | null {
  const targets = stats.targets;
  const proteinPct = stats.protein / targets.protein;
  const carbsPct = stats.carbs / targets.carbs;
  const fatPct = stats.fat / targets.fat;
  const caloriePct = stats.totalCalories / targets.calories;

  if (proteinPct < 0.4 && caloriePct > 0.3) {
    const short = Math.round(targets.protein * (1 - proteinPct));
    return {
      title: "Low protein",
      body: `You're ~${short}g short of target`,
      action: "Add: eggs, paneer, or dal",
      type: "warn",
    };
  }

  if (stats.caloriesLeft <= 0) {
    return {
      title: "Over budget",
      body: `${Math.abs(stats.caloriesLeft)} kcal over target`,
      action: "Consider lighter meals next",
      type: "warn",
    };
  }

  if (proteinPct >= 0.85 && carbsPct >= 0.6) {
    return {
      title: "Strong intake today",
      body: "Protein and carbs are well balanced",
      action: "Keep this pattern tomorrow",
      type: "good",
    };
  }

  if (carbsPct > 0.85 && proteinPct < 0.5) {
    return {
      title: "High carbs, low protein",
      body: "Ratio is skewed toward carbs",
      action: "Add: dal, chicken, or tofu",
      type: "warn",
    };
  }

  if (fatPct > 0.9) {
    return {
      title: "Fat nearing limit",
      body: `${Math.round(targets.fat * fatPct)}g of ${targets.fat}g used`,
      action: "Go lighter on oil/ghee next",
      type: "warn",
    };
  }

  if (caloriePct < 0.3) {
    return {
      title: "Room to eat more",
      body: `${stats.caloriesLeft} kcal remaining`,
      action: "Plan your next meal",
      type: "info",
    };
  }

  return null;
}

export function NutritionSummary({
  stats,
  weeklyMeals,
  currentDayIndex,
}: NutritionSummaryProps) {
  const targets = stats.targets ?? {
    calories: stats.goal,
    protein: MACRO_TARGETS.protein,
    carbs: MACRO_TARGETS.carbs,
    fat: MACRO_TARGETS.fat,
  };
  const caloriePct = Math.round((stats.totalCalories / targets.calories) * 100);
  const remaining = stats.caloriesLeft;
  const isOver = remaining <= 0;

  const headline = getStatusHeadline(stats);
  const insight = getInsight(stats);
  const headlineStyle = headlineStyles[headline.variant];
  const InsightIcon = insight ? insightStyles[insight.type].Icon : null;

  const radarData = [
    {
      subject: "Protein",
      value: Math.min(
        100,
        Math.round((stats.protein / targets.protein) * 100),
      ),
    },
    {
      subject: "Carbs",
      value: Math.min(
        100,
        Math.round((stats.carbs / targets.carbs) * 100),
      ),
    },
    {
      subject: "Fat",
      value: Math.min(100, Math.round((stats.fat / targets.fat) * 100)),
    },
    {
      subject: "Cals",
      value: Math.min(100, caloriePct),
    },
  ];

  return (
    <aside className="sticky top-4 rounded-xl border border-border/60 bg-card p-4 sm:p-5">
      {/* Headline — the anchor */}
      <div className="mb-4 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-sm font-semibold tracking-tight",
              headlineStyle.accent,
            )}
          >
            {headline.text}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
            <span
              className={cn(
                "inline-flex items-baseline gap-0.5 font-semibold",
                isOver ? "text-red-600 dark:text-red-400" : "text-foreground",
              )}
            >
              {isOver ? "+" : ""}
              <NumberTicker
                value={Math.abs(remaining)}
                className={cn(
                  "text-[11px] font-semibold tracking-normal tabular-nums",
                  isOver
                    ? "text-red-600 dark:text-red-400"
                    : "text-foreground",
                )}
              />
              <span>kcal</span>
            </span>{" "}
            {isOver ? "over" : "remaining"} ·{" "}
            <span className="font-medium text-foreground/70">
              {caloriePct}% of daily goal
            </span>
          </p>
        </div>
        <CalorieRing value={caloriePct} colorClass={headlineStyle.ring} />
      </div>

      {/* Radar — flat primary fill */}
      <div className="mx-auto mb-4 w-full max-w-[280px]">
        <ChartContainer
          config={radarChartConfig}
          className="aspect-square text-primary"
          initialDimension={{ width: 280, height: 280 }}
        >
          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
            <PolarGrid
              stroke="currentColor"
              className="text-border"
              strokeOpacity={0.3}
              strokeDasharray="3 3"
            />
            <PolarAngleAxis
              dataKey="subject"
              tick={{
                fontSize: 11,
                fill: "currentColor",
                fontWeight: 500,
              }}
              className="text-muted-foreground"
            />
            <PolarRadiusAxis
              tick={false}
              axisLine={false}
              domain={[0, 100]}
            />
            <Radar
              dataKey="value"
              stroke="currentColor"
              fill="currentColor"
              fillOpacity={0.15}
              strokeWidth={2}
              dot={{
                r: 3,
                fill: "currentColor",
                strokeWidth: 0,
              }}
              animationDuration={800}
              animationEasing="ease-out"
            />
          </RadarChart>
        </ChartContainer>
      </div>

      {/* Macro bars — with status indicators */}
      <div className="mb-4 border-t border-border/40 pt-4">
        <div className="mb-1">
          <span className="text-xs font-medium text-muted-foreground">
            Macros
          </span>
        </div>
        <div className="space-y-1">
          <MacroBar
            label="Protein"
            value={stats.protein}
            target={targets.protein}
            color="bg-sky-500"
          />
          <MacroBar
            label="Carbs"
            value={stats.carbs}
            target={targets.carbs}
            color="bg-orange-500"
          />
          <MacroBar
            label="Fat"
            value={stats.fat}
            target={targets.fat}
            color="bg-rose-500"
          />
          <MacroBar
            label="Calories"
            value={stats.totalCalories}
            target={targets.calories}
            color="bg-amber-500"
          />
        </div>
      </div>

      {/* Insight block — the brain */}
      {insight && InsightIcon && (
        <BlurFade
          key={`${insight.type}-${insight.title}`}
          duration={0.35}
          offset={4}
          className="mb-4"
        >
          <div
            className={cn(
              "border-l-2 py-0.5 pl-3",
              insightStyles[insight.type].border,
            )}
          >
            <div className="flex items-center gap-1.5">
              <InsightIcon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  insightStyles[insight.type].icon,
                )}
              />
              <p
                className={cn(
                  "text-[12px] font-semibold",
                  insightStyles[insight.type].title,
                )}
              >
                {insight.title}
              </p>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {insight.body}
            </p>
            <p className="mt-1 text-[11px] font-medium text-foreground/80">
              → {insight.action}
            </p>
          </div>
        </BlurFade>
      )}

      {/* Weekly macro comparison */}
      <WeeklyMacroChart
        weeklyMeals={weeklyMeals}
        currentDayIndex={currentDayIndex}
      />
    </aside>
  );
}
