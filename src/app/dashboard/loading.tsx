"use client";

import { PageSkeleton } from "@/components/ui/page-skeleton";

export default function Loading() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      <PageSkeleton
        name="dashboard"
        className="mx-auto flex min-h-0 w-full max-w-[calc(80rem+3rem)] flex-1 flex-col"
      />
    </div>
  );
}
