"use client";

import { Download, Loader2, UserCog } from "lucide-react";

import { Button } from "@/components/ui/button";

import { StatusMessage } from "./StatusMessage";
import type { SaveStatus } from "./profileForm";

export function AccountSection({
  email,
  exportStatus,
  onManageAccount,
  onExport,
}: {
  email: string;
  exportStatus: SaveStatus;
  onManageAccount: () => void;
  onExport: () => void;
}) {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground">Account</h2>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {email}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Update your name, email address, password and sign-in methods.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-10 shrink-0 rounded-lg px-4"
            onClick={onManageAccount}
          >
            <UserCog className="h-4 w-4" />
            Manage account
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div className="min-w-0 max-w-md">
            <h2 className="text-sm font-semibold text-foreground">
              Export your data
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Download a JSON copy of your profile, target preferences, meals,
              weight logs, exercise plans, notifications and email logs.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-10 shrink-0 rounded-lg px-4"
            onClick={onExport}
            disabled={exportStatus === "saving"}
          >
            {exportStatus === "saving" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export data
          </Button>
        </div>
        {(exportStatus === "saving" || exportStatus === "error") && (
          <div
            className="border-t border-border/60 px-5 py-3 sm:px-6"
            aria-live="polite"
          >
            <StatusMessage status={exportStatus} error="Export failed" />
          </div>
        )}
      </section>
    </div>
  );
}
