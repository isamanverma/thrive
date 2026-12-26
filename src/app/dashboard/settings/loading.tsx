import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-border/60 pb-4">
        <Skeleton className="h-8 w-36" />
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="grid gap-6 pb-6 pt-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
          {/* ID card / profile editor skeleton */}
          <div className="w-full rounded-2xl border border-border bg-card p-4 lg:aspect-[3/4]">
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-8 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-12" />
                  </div>
                </div>
                <Skeleton className="size-3.5" />
              </div>
              <div className="mt-3 space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1">
                    <Skeleton className="h-2.5 w-20" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Skeleton className="h-2.5 w-14" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </div>
                  <div className="space-y-1">
                    <Skeleton className="h-2.5 w-14" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Skeleton className="h-2.5 w-14" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </div>
                  <div className="space-y-1">
                    <Skeleton className="h-2.5 w-14" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="h-8 w-full rounded-lg" />
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-8 w-20 rounded-lg" />
              </div>
            </div>
          </div>

          {/* Data sections skeleton */}
          <div className="min-w-0 divide-y divide-border/60">
            <div className="pb-6">
              <Skeleton className="h-5 w-28" />
              <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-9 w-28" />
                </div>
                <div className="flex gap-8">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-3 w-14" />
                      <Skeleton className="h-5 w-12" />
                    </div>
                  ))}
                </div>
              </div>
              <Skeleton className="mt-4 h-1.5 w-full rounded-full" />
              <Skeleton className="mt-3 h-3 w-32" />
            </div>

            <div className="py-6">
              <Skeleton className="h-5 w-40" />
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              </div>
            </div>

            <div className="pt-6">
              <Skeleton className="h-5 w-32" />
              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
                <div className="space-y-2">
                  <Skeleton className="h-9 w-36 rounded-lg" />
                  <Skeleton className="h-3 w-40" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-9 w-32 rounded-lg" />
                  <Skeleton className="h-3 w-56" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
