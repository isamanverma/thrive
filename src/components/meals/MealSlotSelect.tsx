"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { SLOTS, SLOT_LABELS, type Slot } from "./types";

interface MealSlotSelectProps {
  value: Slot;
  slots?: Slot[];
  onValueChange: (slot: Slot) => void;
  disabled?: boolean;
  size?: "sm" | "default";
  className?: string;
}

export function MealSlotSelect({
  value,
  slots = SLOTS,
  onValueChange,
  disabled = false,
  size = "sm",
  className,
}: MealSlotSelectProps) {
  const options = slots.length > 0 ? slots : SLOTS;
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(next) => onValueChange(next as Slot)}
    >
      <SelectTrigger
        size={size}
        aria-label="Meal slot"
        className={cn(
          "w-auto gap-1 rounded-full border-border/70 bg-background px-2 text-[11px] font-semibold text-foreground shadow-none hover:border-primary/40 hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-primary/40 [&_svg]:size-3 [&_svg]:text-muted-foreground",
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="start" sideOffset={4} className="min-w-[8rem] rounded-xl">
        {options.map((slot) => (
          <SelectItem key={slot} value={slot} className="rounded-lg py-1.5 pl-2.5 pr-7 text-xs">
            {SLOT_LABELS[slot]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
