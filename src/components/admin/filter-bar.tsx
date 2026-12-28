"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, RotateCcw, Search } from "lucide-react";

import { buildAdminHref } from "@/lib/admin/url";
import { cn } from "@/lib/utils";

export interface AdminFilterOption {
  value: string;
  label: string;
}

export interface AdminFilterField {
  name: string;
  type: "search" | "select";
  label: string;
  placeholder?: string;
  options?: AdminFilterOption[];
  defaultValue: string;
  className?: string;
}

export interface AdminFilterBarProps {
  basePath: string;
  fields: AdminFilterField[];
  /** Current URL query params, so unrelated params (e.g. userId) survive. */
  currentParams: Record<string, string>;
  initialValues: Record<string, string>;
}

export function AdminFilterBar({
  basePath,
  fields,
  currentParams,
  initialValues,
}: AdminFilterBarProps) {
  const router = useRouter();
  // Callers key this component by the serialized initial values so server
  // navigation (back/forward, reset, type cards) remounts it with fresh state.
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [pending, startTransition] = useTransition();

  const navigate = (nextValues: Record<string, string>) => {
    const nextParams: Record<string, string> = { ...currentParams };
    delete nextParams.page;
    for (const field of fields) {
      const raw = (nextValues[field.name] ?? "").trim();
      if (!raw || raw === field.defaultValue) delete nextParams[field.name];
      else nextParams[field.name] = raw;
    }
    startTransition(() => {
      router.replace(buildAdminHref(basePath, nextParams), { scroll: false });
    });
  };

  const hasActiveFilter = fields.some(
    (field) => (values[field.name] ?? "") !== field.defaultValue,
  );
  const hasSearchField = fields.some((field) => field.type === "search");

  const handleReset = () => {
    const next: Record<string, string> = {};
    for (const field of fields) next[field.name] = field.defaultValue;
    setValues(next);
    navigate(next);
  };

  return (
    <form
      role="search"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        navigate(values);
      }}
      className="flex flex-wrap items-center gap-2"
    >
      {fields.map((field) =>
        field.type === "search" ? (
          <div
            key={field.name}
            className={cn(
              "relative min-w-[190px] flex-1 sm:max-w-[280px]",
              field.className,
            )}
          >
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              name={field.name}
              value={values[field.name] ?? ""}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [field.name]: event.target.value,
                }))
              }
              placeholder={field.placeholder}
              aria-label={field.label}
              maxLength={200}
              autoComplete="off"
              className="h-9 w-full rounded-xl border border-input bg-background pl-8 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
            />
          </div>
        ) : (
          <div key={field.name} className={cn("relative", field.className)}>
            <select
              name={field.name}
              value={values[field.name] ?? ""}
              aria-label={field.label}
              onChange={(event) => {
                const next = {
                  ...values,
                  [field.name]: event.target.value,
                };
                setValues(next);
                navigate(next);
              }}
              className="h-9 w-full appearance-none rounded-xl border border-input bg-background pl-3 pr-8 text-sm outline-none transition-colors focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
            >
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        ),
      )}
      {hasSearchField ? (
        <button
          type="submit"
          disabled={pending}
          aria-label="Apply filters"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="size-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Apply</span>
        </button>
      ) : null}
      {hasActiveFilter ? (
        <button
          type="button"
          onClick={handleReset}
          disabled={pending}
          aria-label="Reset filters"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      ) : null}
    </form>
  );
}
