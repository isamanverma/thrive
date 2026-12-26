import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden">
      {/* Header skeleton */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-40 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      </div>

      {/* Stats row */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={`stat-${index}`} className="h-10 rounded-lg" />
        ))}
      </div>

      {/* Weekly grid skeleton */}
      <div className="grid min-h-0 flex-1 grid-cols-[40px_repeat(7,minmax(0,1fr))] grid-rows-[auto_repeat(4,minmax(0,1fr))] gap-1.5">
        <Skeleton className="h-12 w-full rounded-lg" />
        {Array.from({ length: 7 }).map((_, index) => (
          <Skeleton key={`head-${index}`} className="h-12 w-full rounded-lg" />
        ))}
        {Array.from({ length: 4 }).map((_, row) => (
          <React.Fragment key={`row-${row}`}>
            <Skeleton className="h-full min-h-[64px] w-full rounded-lg" />
            {Array.from({ length: 7 }).map((_, col) => (
              <Skeleton
                key={`cell-${row}-${col}`}
                className="h-full min-h-[64px] w-full rounded-lg"
              />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
