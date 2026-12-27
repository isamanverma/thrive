"use client";

import { PageSkeleton } from "@/components/ui/page-skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen w-full bg-background">
      <PageSkeleton name="landing" className="min-h-screen w-full" />
    </div>
  );
}
