"use client";

import type { WeeklyMeals } from "./types";
import { Bar, BarChart, CartesianGrid, XAxis, Tooltip, Cell } from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { MACRO_COLORS } from "@/lib/macroColors";

interface WeeklyMacroChartProps {
  weeklyMeals: WeeklyMeals;
  currentDayIndex: number;
}

const chartConfig = {
  protein: {
    label: "Protein",
    color: MACRO_COLORS.protein.hex,
  },
  carbs: {
    label: "Carbs",
    color: MACRO_COLORS.carbs.hex,
  },
  fat: {
    label: "Fat",
    color: MACRO_COLORS.fat.hex,
  },
} satisfies ChartConfig;

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function computeDayMacros(dayMeals: WeeklyMeals[number] | undefined): {
  protein: number;
  carbs: number;
  fat: number;
} {
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  Object.values(dayMeals ?? {}).forEach((entries) => {
    entries?.forEach((entry) => {
      if (!entry.completed) return;
      protein += entry.macros.protein;
      carbs += entry.macros.carbs;
      fat += entry.macros.fat;
    });
  });

  return { protein, carbs, fat };
}

export function WeeklyMacroChart({
  weeklyMeals,
  currentDayIndex,
}: WeeklyMacroChartProps) {
  const data = dayLabels.map((label, i) => {
    const macros = computeDayMacros(weeklyMeals[i]);
    return {
      day: label,
      ...macros,
      isToday: i === currentDayIndex,
    };
  });

  const hasToday =
    currentDayIndex >= 0 && currentDayIndex < dayLabels.length;

  return (
    <div className="mt-4 border-t border-border/40 pt-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-tight text-foreground/80">
            Weekly Macros
          </p>
        </div>
        {hasToday && (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Today
          </span>
        )}
      </div>
      <ChartContainer config={chartConfig} className="h-[160px] w-full">
        <BarChart
          data={data}
          accessibilityLayer
          margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
          barCategoryGap="18%"
          barGap={2}
        >
          <CartesianGrid
            vertical={false}
            stroke="currentColor"
            className="text-border"
            strokeOpacity={0.7}
            strokeDasharray="2.5 3"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{
              fontSize: 10,
              fill: "currentColor",
              fontWeight: 500,
            }}
            className="text-muted-foreground"
            tickMargin={6}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", fillOpacity: 0.55 }}
            content={
              <ChartTooltipContent
                indicator="dot"
                labelClassName="text-[11px]"
              />
            }
          />
          <Bar
            dataKey="protein"
            fill="currentColor"
            className={MACRO_COLORS.protein.chart}
            radius={[4, 4, 1, 1]}
            barSize={9}
          >
            {data.map((entry, index) => (
              <Cell
                key={`protein-${index}`}
                fillOpacity={entry.isToday ? 1 : 0.36}
              />
            ))}
          </Bar>
          <Bar
            dataKey="carbs"
            fill="currentColor"
            className={MACRO_COLORS.carbs.chart}
            radius={[4, 4, 1, 1]}
            barSize={9}
          >
            {data.map((entry, index) => (
              <Cell
                key={`carbs-${index}`}
                fillOpacity={entry.isToday ? 1 : 0.36}
              />
            ))}
          </Bar>
          <Bar
            dataKey="fat"
            fill="currentColor"
            className={MACRO_COLORS.fat.chart}
            radius={[4, 4, 1, 1]}
            barSize={9}
          >
            {data.map((entry, index) => (
              <Cell
                key={`fat-${index}`}
                fillOpacity={entry.isToday ? 1 : 0.36}
              />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`size-2 rounded-full ${MACRO_COLORS.protein.bg}`}
          />
          Protein
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className={`size-2 rounded-full ${MACRO_COLORS.carbs.bg}`} />
          Carbs
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className={`size-2 rounded-full ${MACRO_COLORS.fat.bg}`} />
          Fat
        </span>
      </div>
    </div>
  );
}
