import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { MiuPalette } from "@/components/miu/MiuPalette";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { requireAdminPage } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: {
    default: "Admin — Thrive",
    template: "%s — Thrive Admin",
  },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminPage();

  return (
    <TooltipProvider>
      <SidebarProvider>
        <a
          href="#admin-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Skip to content
        </a>
        <AdminSidebar admin={{ name: admin.name, email: admin.email }} />
        <SidebarInset className="min-w-0 overflow-x-hidden overflow-y-auto bg-background">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3 md:hidden">
            <div className="flex min-w-0 items-center gap-2">
              <SidebarTrigger
                title="Open admin menu"
                aria-label="Open admin menu"
                className="-ml-1 size-8 text-muted-foreground hover:bg-muted hover:text-foreground"
              />
              <Link href="/admin" className="flex shrink-0 items-center gap-2">
                <Image
                  src="/logo.png"
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 rounded-lg object-cover"
                />
                <span className="font-heading text-base font-semibold tracking-tight">
                  Thrive
                </span>
                <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Admin
                </span>
              </Link>
            </div>
          </header>
          <main
            id="admin-main"
            className="mx-auto flex w-full min-w-0 max-w-[1320px] flex-1 flex-col gap-4 px-4 py-4 md:px-6 md:py-5 lg:px-8"
          >
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
      <MiuPalette isAdmin />
    </TooltipProvider>
  );
}
