"use client";

import {
  CalendarPlus,
  ChevronDown,
  Copy,
  Eraser,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MealPlanToolsMenuProps {
  disabled?: boolean;
  plannedCount: number;
  onPlanLikeLastWeek: () => void;
  onCopyDay: () => void;
  onClearPlans: () => void;
}

export function MealPlanToolsMenu({
  disabled = false,
  plannedCount,
  onPlanLikeLastWeek,
  onCopyDay,
  onClearPlans,
}: MealPlanToolsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className="h-10 gap-1.5 rounded-full px-3.5 text-xs font-semibold sm:h-9"
        >
          <CalendarPlus className="size-3.5" aria-hidden="true" />
          Planning tools
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
          Fill the board with planned meals
        </DropdownMenuLabel>
        <DropdownMenuItem onSelect={onPlanLikeLastWeek} className="text-xs">
          <CalendarPlus className="size-3.5" />
          Plan like last week
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onCopyDay} className="text-xs">
          <Copy className="size-3.5" />
          Copy day to date…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={plannedCount === 0}
          onSelect={onClearPlans}
          className="text-xs"
        >
          <Eraser className="size-3.5" />
          Clear plans{plannedCount > 0 ? ` (${plannedCount})` : ""}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
