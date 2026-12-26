import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border/60 pb-3">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-7 w-28 rounded-full" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden overscroll-contain pb-2 pt-4 lg:gap-3 lg:overflow-hidden">
        <div className="shrink-0 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-8 w-36" />
                <Skeleton className="h-6 w-36 rounded-full" />
              </div>
              <Skeleton
                className="mt-2.5 w-full rounded-xl"
                style={{ aspectRatio: "7 / 1" }}
              />
              <div className="mt-1 flex justify-between">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="h-3 w-6" />
                ))}
              </div>
            </div>
            <div className="space-y-3 border-t border-border/60 pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <Skeleton className="h-5 w-28" />
              <div className="space-y-2">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          <div className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
              <Skeleton className="h-10 w-44 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-1.5 w-full rounded-full" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          </div>

          <div className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="mt-3 h-7 w-28" />
            <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
            <div className="mt-3 grid grid-cols-3 gap-3 border-t border-border/60 pt-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-1.5">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-4 w-14" />
                  <Skeleton className="h-1 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          <div className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
            <Skeleton className="h-5 w-28" />
            <div className="mt-3 space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-6 w-32 rounded-full" />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
