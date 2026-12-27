"use client";

import { PageSkeleton } from "@/components/ui/page-skeleton";

export default function Loading() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <PageSkeleton
        name="exercise-plans"
        className="flex h-full min-h-0 flex-1 flex-col"
      />
    </div>
  );
}
