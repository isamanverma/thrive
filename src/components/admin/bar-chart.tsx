import { cn } from "@/lib/utils";

export interface AdminBarSegment {
  value: number;
  className: string;
  label: string;
}

export interface AdminBarChartDatum {
  /** Short visible axis label, e.g. "Dec 28". */
  axisLabel: string;
  /** Full tooltip description for the day/bar. */
  title: string;
  segments: AdminBarSegment[];
  total: number;
}

export interface AdminBarChartProps {
  data: AdminBarChartDatum[];
  ariaLabel: string;
  summary: string;
  legend?: Array<{ label: string; className: string }>;
  className?: string;
  heightClassName?: string;
}

function axisIndices(count: number): number[] {
  if (count <= 0) return [];
  if (count <= 7) {
    return Array.from({ length: count }, (_, index) => index);
  }
  const candidates = [
    0,
    Math.floor((count - 1) / 3),
    Math.floor(((count - 1) * 2) / 3),
    count - 1,
  ];
  return Array.from(new Set(candidates));
}

export function AdminBarChart({
  data,
  ariaLabel,
  summary,
  legend,
  className,
  heightClassName = "h-28",
}: AdminBarChartProps) {
  const maxValue = Math.max(1, ...data.map((item) => item.total));
  const labels = axisIndices(data.length).map((index) => ({
    index,
    label: data[index]?.axisLabel ?? "",
  }));

  return (
    <figure
      role="group"
      aria-label={`${ariaLabel}. ${summary}`}
      className={cn("min-w-0", className)}
    >
      {legend && legend.length > 0 ? (
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {legend.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
            >
              <span
                aria-hidden="true"
                className={cn("size-2 rounded-[2px]", item.className)}
              />
              {item.label}
            </span>
          ))}
        </div>
      ) : null}

      <div className="relative">
        <div className={cn("flex items-end gap-[3px]", heightClassName)} aria-hidden="true">
          {data.map((item, index) => {
            const heightPercent =
              item.total > 0 ? Math.max(4, (item.total / maxValue) * 100) : 0;
            return (
              <div
                key={index}
                title={item.title}
                className="flex h-full min-w-0 flex-1 items-end rounded-[3px] bg-muted/40"
              >
                {item.total > 0 ? (
                  <div
                    className="flex w-full flex-col-reverse overflow-hidden rounded-[3px]"
                    style={{ height: `${heightPercent}%` }}
                  >
                    {item.segments
                      .filter((segment) => segment.value > 0)
                      .map((segment) => (
                        <span
                          key={segment.label}
                          title={segment.label}
                          className={cn("min-h-[2px] w-full", segment.className)}
                          style={{ flexGrow: segment.value, flexBasis: 0 }}
                        />
                      ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] tabular-nums text-muted-foreground">
          {labels.map((entry) => (
            <span key={entry.index} className="whitespace-nowrap">
              {entry.label}
            </span>
          ))}
        </div>
      </div>

      <div className="sr-only">
        <table>
          <caption>{ariaLabel}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index}>
                <th scope="row">{item.title}</th>
                <td>{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
