"use client";

import { Download, Loader2, UserCog } from "lucide-react";

import { Button } from "@/components/ui/button";

import { SectionHeading } from "./SectionHeading";
import { StatusMessage } from "./StatusMessage";
import type { SaveStatus } from "./profileForm";

export function DataSection({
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
    <section className="pt-6">
      <SectionHeading title="Account & data" />
      <div className="flex min-w-0 flex-wrap items-start gap-x-8 gap-y-4">
        <div className="flex flex-col items-start gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-10 rounded-lg px-4 sm:h-9"
            onClick={onManageAccount}
          >
            <UserCog className="h-4 w-4" />
            Manage account
          </Button>
          <p className="max-w-[260px] truncate text-xs text-muted-foreground">
            {email}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-10 rounded-lg px-4 sm:h-9"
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
          <div className="self-center" aria-live="polite">
            <StatusMessage status={exportStatus} error="Export failed" />
          </div>
        )}
      </div>
    </section>
  );
}
