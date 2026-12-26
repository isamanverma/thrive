"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface WeeklyProgressChartProps {
  mealData: number[];
  exerciseData: number[];
  labels: string[];
  adherence?: number;
}

const chartConfig = {
  meals: {
    label: "Meals",
    color: "hsl(24 95% 53%)", // Warm orange for meals
  },
  exercise: {
    label: "Exercise",
    color: "hsl(217 91% 60%)", // Blue for exercise
  },
} satisfies ChartConfig;

export function WeeklyProgressChart({
  mealData,
  exerciseData,
  labels,
  adherence: _adherence,
}: WeeklyProgressChartProps) {
  // Transform the data into the format expected by recharts
  const chartData = labels.map((label, index) => ({
    day: label,
    meals: mealData[index] || 0,
    // TODO: Replace with real exercise data from API when available
    exercise: exerciseData[index] || 0,
  }));

  return (
    <div className="relative h-56">
      <ChartContainer
        config={chartConfig}
        className="relative h-full w-full [&_.recharts-cartesian-grid_line]:stroke-border/60"
      >
        <LineChart
          accessibilityLayer
          data={chartData}
          margin={{
            left: 12,
            right: 12,
            top: 8,
            bottom: 8,
          }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            className="stroke-muted/30"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tick={{ fontSize: 12 }}
            className="text-muted-foreground"
          />
          <YAxis domain={[0, 100]} hide />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="line" />}
          />
          <Line
            dataKey="meals"
            type="monotone"
            stroke="var(--color-meals)"
            strokeWidth={2.75}
            dot={{
              fill: "var(--color-meals)",
              strokeWidth: 0,
              r: 3,
            }}
            activeDot={{
              r: 5,
              stroke: "var(--color-meals)",
              strokeWidth: 2,
              fill: "var(--card)",
            }}
          />
          <Line
            dataKey="exercise"
            type="monotone"
            stroke="var(--color-exercise)"
            strokeWidth={2.75}
            dot={{
              fill: "var(--color-exercise)",
              strokeWidth: 0,
              r: 3,
            }}
            activeDot={{
              r: 5,
              stroke: "var(--color-exercise)",
              strokeWidth: 2,
              fill: "var(--card)",
            }}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
