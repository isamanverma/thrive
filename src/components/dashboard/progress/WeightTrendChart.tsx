"use client";

import { parseDateKey } from "@/lib/mealDate";
import type { ProgressEntryView } from "@/lib/progress";

interface WeightTrendChartProps {
  entries: ProgressEntryView[];
}

interface ChartPoint {
  date: string;
  value: number;
}

const CHART = {
  width: 840,
  height: 148,
  padLeft: 42,
  padRight: 14,
  padTop: 12,
  padBottom: 24,
};

function formatShortDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function buildXAxisIndices(count: number): number[] {
  if (count <= 6) return Array.from({ length: count }, (_, i) => i);
  const indices = new Set<number>([0, count - 1]);
  for (let slot = 1; slot <= 4; slot += 1) {
    indices.add(Math.round((slot * (count - 1)) / 5));
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export function WeightTrendChart({ entries }: WeightTrendChartProps) {
  const points: ChartPoint[] = entries
    .filter(
      (entry): entry is ProgressEntryView & { weight: number } =>
        typeof entry.weight === "number" && Number.isFinite(entry.weight),
    )
    .map((entry) => ({ date: entry.date, value: entry.weight }));

  if (points.length === 0) return null;

  const values = points.map((point) => point.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const span = Math.max(maxValue - minValue, 0.5);
  const pad = Math.max(span * 0.18, 0.3);
  const yMin = minValue - pad;
  const yMax = maxValue + pad;

  const innerWidth = CHART.width - CHART.padLeft - CHART.padRight;
  const innerHeight = CHART.height - CHART.padTop - CHART.padBottom;

  const xFor = (index: number) => {
    if (points.length === 1) {
      return CHART.padLeft + innerWidth / 2;
    }
    return CHART.padLeft + (index / (points.length - 1)) * innerWidth;
  };
  const yFor = (value: number) =>
    CHART.padTop + ((yMax - value) / (yMax - yMin)) * innerHeight;

  const linePath = points
    .map((point, index) => {
      const x = xFor(index);
      const y = yFor(point.value);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const baseline = CHART.height - CHART.padBottom;
  const areaPath =
    points.length > 1
      ? `${linePath} L ${xFor(points.length - 1).toFixed(1)} ${baseline.toFixed(
          1,
        )} L ${xFor(0).toFixed(1)} ${baseline.toFixed(1)} Z`
      : "";

  const ticks = [yMax, (yMin + yMax) / 2, yMin];
  const xLabelIndices = buildXAxisIndices(points.length);
  const firstDate = formatShortDate(points[0].date);
  const lastDate = formatShortDate(points[points.length - 1].date);

  return (
    <svg
      viewBox={`0 0 ${CHART.width} ${CHART.height}`}
      className="mt-2.5 h-auto w-full overflow-visible"
      role="img"
      aria-label={`Weight trend from ${points[0].value.toFixed(1)} kilograms on ${firstDate} to ${points[points.length - 1].value.toFixed(1)} kilograms on ${lastDate}`}
    >
      <defs>
        <linearGradient id="weight-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {ticks.map((tick) => {
        const y = yFor(tick);
        return (
          <g key={tick.toFixed(2)}>
            <line
              x1={CHART.padLeft}
              x2={CHART.width - CHART.padRight}
              y1={y}
              y2={y}
              stroke="var(--border)"
              strokeDasharray="3 6"
              strokeWidth="1"
            />
            <text
              x={CHART.padLeft - 8}
              y={y + 3}
              textAnchor="end"
              fontSize="10"
              fill="var(--muted-foreground)"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        );
      })}

      {areaPath && <path d={areaPath} fill="url(#weight-area)" />}
      <path
        d={linePath}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((point, index) => {
        const isLast = index === points.length - 1;
        const cx = xFor(index);
        const cy = yFor(point.value);
        return (
          <g key={`${point.date}-${index}`}>
            <title>{`${formatShortDate(point.date)}: ${point.value.toFixed(1)} kg`}</title>
            {isLast && (
              <circle cx={cx} cy={cy} r="9" fill="var(--primary)" opacity="0.14" />
            )}
            <circle
              cx={cx}
              cy={cy}
              r={isLast ? 4 : points.length > 30 ? 2 : 2.75}
              fill={isLast ? "var(--primary)" : "var(--background)"}
              stroke="var(--primary)"
              strokeWidth="2"
            />
          </g>
        );
      })}

      {xLabelIndices.map((index) => {
        const x = xFor(index);
        const anchor =
          index === 0 && points.length > 1
            ? "start"
            : index === points.length - 1 && points.length > 1
              ? "end"
              : "middle";
        return (
          <text
            key={index}
            x={x}
            y={CHART.height - 5}
            textAnchor={anchor}
            fontSize="10"
            fill="var(--muted-foreground)"
          >
            {formatShortDate(points[index].date)}
          </text>
        );
      })}
    </svg>
  );
}
