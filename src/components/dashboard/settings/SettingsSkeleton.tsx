export function SettingsSkeleton() {
  return (
    <div
      className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col"
      aria-hidden="true"
    >
      <div className="flex shrink-0 flex-col gap-2 border-b border-border/60 pb-3">
        <div className="h-7 w-40 rounded-lg bg-muted/60" />
        <div className="h-3 w-64 max-w-full rounded bg-muted/40" />
      </div>
      <div className="pt-5">
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
          <div className="flex flex-col gap-5 p-5 sm:p-6">
            <div className="h-4 w-32 rounded bg-muted/60" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-10 rounded-lg bg-muted/40" />
              <div className="h-10 rounded-lg bg-muted/40" />
            </div>
          </div>
          <div className="h-14 border-t border-border/60 bg-muted/20" />
        </div>
      </div>
      <span className="sr-only">Loading settings</span>
    </div>
  );
}
