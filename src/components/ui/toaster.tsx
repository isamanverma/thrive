"use client";

import { useTheme } from "next-themes";
import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <SonnerToaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      closeButton={false}
      gap={8}
      offset={16}
      mobileOffset={12}
      toastOptions={{
        classNames: {
          toast:
            "font-sans !w-auto !max-w-[340px] !rounded-2xl !border !border-border/70 !bg-popover !px-3.5 !py-3 !text-popover-foreground !shadow-[0_14px_36px_-16px_rgba(0,0,0,0.35)]",
          title: "!text-xs !font-medium !leading-snug",
          description: "!text-[11px] !text-muted-foreground",
          actionButton:
            "!h-7 !rounded-lg !bg-primary !px-2.5 !text-[11px] !font-semibold !text-primary-foreground hover:!bg-primary/90",
          cancelButton:
            "!h-7 !rounded-lg !bg-muted !px-2.5 !text-[11px] !font-medium !text-foreground",
          closeButton: "!hidden",
          icon: "[&_svg]:!size-4",
        },
      }}
    />
  );
}
