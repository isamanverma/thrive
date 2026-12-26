import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading recipe"
      className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background"
    >
      <span className="sr-only">Loading recipe…</span>

      {/* Back Button Skeleton */}
      <div className="w-full shrink-0 border-b border-border bg-background">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
          <Skeleton className="h-6 w-16" />
        </div>
      </div>

      <main className="min-h-0 w-full flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="space-y-8">
                <div className="space-y-3">
                  <Skeleton className="h-10 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>

                <Skeleton className="aspect-square w-full rounded-2xl" />

                <div className="border-y border-border py-5">
                  <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i}>
                        <Skeleton className="mx-auto mb-2 h-3 w-16" />
                        <Skeleton className="mx-auto h-6 w-14" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="mb-12">
                <Skeleton className="mb-6 h-8 w-40" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center p-2 text-center"
                    >
                      <Skeleton className="mb-3 h-20 w-20 rounded-full" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-12">
                <Skeleton className="mb-6 h-8 w-40" />
                <div className="divide-y divide-border">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4 py-4">
                      <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Skeleton className="mb-6 h-8 w-48" />
                <Skeleton className="aspect-video w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
