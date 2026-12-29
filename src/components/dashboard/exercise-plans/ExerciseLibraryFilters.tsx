"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExerciseFacets } from "@/lib/exerciseTypes";

const ALL = "all";

export interface ExerciseLibraryFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  bodyPart: string;
  onBodyPartChange: (value: string) => void;
  equipment: string;
  onEquipmentChange: (value: string) => void;
  target: string;
  onTargetChange: (value: string) => void;
  facets: ExerciseFacets;
  hasFilters: boolean;
  onReset: () => void;
  layout?: "inline" | "sidebar";
}

export function ExerciseLibraryFilters({
  query,
  onQueryChange,
  bodyPart,
  onBodyPartChange,
  equipment,
  onEquipmentChange,
  target,
  onTargetChange,
  facets,
  hasFilters,
  onReset,
  layout = "inline",
}: ExerciseLibraryFiltersProps) {
  const search = (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={
          layout === "sidebar"
            ? "Search exercises…"
            : "Search 1,324 exercises by name, muscle, or equipment…"
        }
        aria-label="Search exercises"
        className="h-9 pl-9 pr-9"
      />
      {query && (
        <button
          type="button"
          onClick={() => onQueryChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );

  if (layout === "sidebar") {
    return (
      <div className="space-y-3">
        {search}
        <div className="space-y-2.5">
          <SidebarSelect
            label="Body part"
            value={bodyPart}
            onChange={onBodyPartChange}
            options={facets.bodyParts}
          />
          <SidebarSelect
            label="Equipment"
            value={equipment}
            onChange={onEquipmentChange}
            options={facets.equipments}
          />
          <SidebarSelect
            label="Target muscle"
            value={target}
            onChange={onTargetChange}
            options={facets.targets}
          />
        </div>
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="h-8 w-full gap-1 rounded-full text-xs"
          >
            <X className="size-3.5" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {search}
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label="Body part"
          value={bodyPart}
          onChange={onBodyPartChange}
          options={facets.bodyParts}
          className="w-[calc(50%-0.25rem)] sm:w-40"
        />
        <FilterSelect
          label="Equipment"
          value={equipment}
          onChange={onEquipmentChange}
          options={facets.equipments}
          className="w-[calc(50%-0.25rem)] sm:w-44"
        />
        <FilterSelect
          label="Target muscle"
          value={target}
          onChange={onTargetChange}
          options={facets.targets}
          className="w-[calc(50%-0.25rem)] sm:w-44"
        />
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-9 gap-1 rounded-full px-3 text-xs"
          >
            <X className="size-3.5" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

function SidebarSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="space-y-1">
      <span className="block text-[11px] font-medium text-muted-foreground">
        {label}
      </span>
      <Select
        value={value || ALL}
        onValueChange={(next) => onChange(next === ALL ? "" : next)}
      >
        <SelectTrigger
          aria-label={label}
          className="h-9 w-full rounded-xl text-xs"
        >
          <SelectValue placeholder="Any" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Any</SelectItem>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {formatExerciseLabel(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  className?: string;
}) {
  return (
    <Select
      value={value || ALL}
      onValueChange={(next) => onChange(next === ALL ? "" : next)}
    >
      <SelectTrigger
        aria-label={label}
        className={className ? `h-9 rounded-xl text-xs ${className}` : "h-9 rounded-xl text-xs"}
      >
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{label}: Any</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {formatExerciseLabel(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
