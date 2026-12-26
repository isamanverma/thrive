import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_ROWS = ["r1", "r2", "r3"] as const;
const SKELETON_DAYS = ["d1", "d2", "d3", "d4", "d5", "d6", "d7"] as const;

export default function Loading() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-4xl shrink-0 pt-1">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-52" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="mx-auto w-full max-w-4xl space-y-8 pb-16 pt-6">
          {/* Today panel */}
          <div className="rounded-2xl border border-border/60 p-5 sm:p-6">
            <div className="flex gap-5">
              <Skeleton className="hidden h-28 w-20 shrink-0 rounded-xl sm:block" />
              <div className="min-w-0 flex-1 space-y-4">
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-40" />
                </div>
                <div className="flex gap-1">
                  {SKELETON_DAYS.map((day) => (
                    <Skeleton key={day} className="h-14 flex-1 rounded-xl" />
                  ))}
                </div>
                <div className="space-y-2 pt-1">
                  {SKELETON_ROWS.map((row) => (
                    <div key={row} className="flex items-center gap-3 py-1.5">
                      <Skeleton className="size-5 shrink-0 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-40" />
                        <Skeleton className="h-2.5 w-28" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Plans list */}
          <div className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <div className="divide-y divide-border/60 rounded-2xl border border-border/60">
              {SKELETON_ROWS.map((row) => (
                <div key={row} className="flex items-center gap-4 px-5 py-4">
                  <Skeleton className="size-9 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-56 max-w-full" />
                  </div>
                  <Skeleton className="hidden h-6 w-20 sm:block" />
                  <Skeleton className="size-8 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
