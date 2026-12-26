import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden md:-mx-6 md:-mt-6">
      <div className="hidden shrink-0 items-center justify-end border-b border-border/80 md:flex md:h-16 md:px-6">
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-[calc(80rem+3rem)] flex-1 flex-col gap-5 overflow-y-auto pb-20 pt-2 md:px-6 md:pb-0 md:pt-5 lg:overflow-hidden">
        <div className="flex shrink-0 flex-col items-center gap-3">
          <Skeleton className="h-9 w-56 rounded-full" />
          <Skeleton className="h-13 w-[300px] rounded-full sm:w-[330px]" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col lg:col-span-7 lg:min-h-0">
            <div className="mb-4 flex shrink-0 items-end justify-between gap-3 border-b border-border/60 pb-3">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-24" />
              </div>
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="space-y-4">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className="grid grid-cols-[36px_minmax(0,1fr)] gap-x-4"
                >
                  <Skeleton className="size-9 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-5 lg:col-span-5 lg:min-h-0">
            <div className="rounded-2xl border border-border/70 bg-card p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-2.5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="size-20 shrink-0 rounded-full md:size-24" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border/60 pt-4">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-5 w-24" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-2 w-full" />
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-end justify-between gap-3 border-b border-border/60 pb-3">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-6 w-24" />
                </div>
                <Skeleton className="h-3 w-20" />
              </div>
              {[0, 1].map((index) => (
                <Skeleton key={index} className="h-32 w-full rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
