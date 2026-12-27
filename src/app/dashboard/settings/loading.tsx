"use client";

import { PageSkeleton } from "@/components/ui/page-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col overflow-hidden">
      <PageSkeleton
        name="settings"
        className="flex min-h-0 flex-1 flex-col"
      />
    </div>
  );
}
