import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import Image from "next/image";
import Link from "next/link";
import { AppSidebar } from "@/components/app-sidebar";
import { NotificationsPopover } from "@/components/dashboard/NotificationsPopover";
import { TooltipProvider } from "@/components/ui/tooltip";
import UserCheck from "@/components/UserCheck";
import { PreferencesSync } from "@/components/preferences-sync";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserCheck>
      <PreferencesSync />
      <TooltipProvider>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset className="bg-background">
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4 md:h-16 md:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger
                  title="Open menu"
                  aria-label="Open menu"
                  className="-ml-1 size-8 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
                />
                <Link
                  href="/dashboard"
                  className="flex shrink-0 items-center gap-2 md:hidden"
                >
                  <Image
                    src="/logo.png"
                    alt="Thrive Logo"
                    width={28}
                    height={28}
                    className="size-7 rounded-lg object-cover"
                  />
                  <span className="font-heading text-base font-semibold tracking-tight">
                    Thrive
                  </span>
                </Link>
              </div>
              <div className="flex items-center gap-1">
                <NotificationsPopover />
              </div>
            </header>
            <div className="relative mx-auto flex min-h-0 w-full min-w-0 max-w-[1440px] flex-1 flex-col gap-4 overflow-hidden p-4 md:p-6">
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </UserCheck>
  );
}
