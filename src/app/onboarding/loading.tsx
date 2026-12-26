import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading onboarding"
      className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background"
    >
      <span className="sr-only">Loading onboarding…</span>

      {/* Navbar */}
      <nav className="mx-auto flex h-14 w-full max-w-2xl shrink-0 items-center justify-between px-4 sm:px-6">
        <div className="flex flex-row items-center gap-2">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="h-8 w-20 rounded-lg" />
      </nav>

      {/* Progress Bar */}
      <div className="mx-auto mt-1 w-full max-w-2xl shrink-0 px-4 sm:px-6">
        <div className="px-1">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
          <div className="mt-1.5 flex items-center gap-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-1 flex-1 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Form skeleton */}
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 sm:p-5">
          <div className="w-full max-w-2xl">
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
              <Skeleton className="mx-auto mb-4 h-20 w-20 rounded-full" />
              <Skeleton className="mx-auto mb-1.5 h-3 w-20" />
              <Skeleton className="mx-auto mb-1.5 h-7 w-3/4" />
              <Skeleton className="mx-auto mb-5 h-4 w-1/2" />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-xl" />
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <Skeleton className="h-9 w-20 rounded-xl" />
                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="shrink-0 pb-3 text-center sm:pb-4">
        <Skeleton className="mx-auto h-3 w-36" />
      </div>
    </div>
  );
}
