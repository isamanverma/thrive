"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface ExercisePlansHeaderProps {
  onCreate: () => void;
}

export function ExercisePlansHeader({ onCreate }: ExercisePlansHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Exercise Plans
      </h1>
      <Button
        type="button"
        size="sm"
        onClick={onCreate}
        className="h-9 shrink-0 gap-1.5 rounded-full px-4 text-xs font-semibold"
      >
        <Plus className="size-3.5" aria-hidden="true" />
        New plan
      </Button>
    </header>
  );
}
