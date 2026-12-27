"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export interface ExercisePlansHeaderProps {
  onCreate: () => void;
}

export function ExercisePlansHeader({ onCreate }: ExercisePlansHeaderProps) {
  return (
    <PageHeader
      eyebrow="Training"
      title="Exercise Plans"
      subtitle="Weekly workouts with per-day completion"
      actions={
        <Button
          type="button"
          size="sm"
          onClick={onCreate}
          className="h-10 shrink-0 gap-1.5 rounded-full px-4 text-xs font-semibold sm:h-9"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          New plan
        </Button>
      }
    />
  );
}
