"use client";

import { useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowLeft, Monitor, Moon, Sun } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

import { ADMIN_NAV_GROUPS, isAdminNavActive } from "./admin-nav";

const itemClass =
  "group/nav-item relative gap-3 rounded-xl px-2.5 text-sm font-medium transition-all duration-200";
const activeItemClass =
  "bg-sidebar-accent text-sidebar-primary hover:bg-sidebar-accent hover:text-sidebar-primary";
const idleItemClass =
  "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground";

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeValue = (typeof themeOptions)[number]["value"];

function getInitials(name: string | null, email: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length > 0) {
    return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
  }
  return email.trim().slice(0, 2).toUpperCase() || "A";
}

const emptySubscribe = () => () => {};

function AdminThemeControl() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <div className="flex h-9 items-center justify-between gap-2 px-2.5 text-sm font-medium text-muted-foreground">
        <span>Theme</span>
        <span aria-hidden="true" className="h-7 w-[84px] rounded-full bg-muted" />
      </div>
    );
  }

  const currentTheme: ThemeValue = themeOptions.some(
    (option) => option.value === theme,
  )
    ? (theme as ThemeValue)
    : "system";

  return (
    <div className="flex h-9 items-center justify-between gap-2 px-2.5 text-sm font-medium text-muted-foreground">
      <span>Theme</span>
      <div
        role="group"
        aria-label="Theme"
        className="flex items-center gap-0.5 rounded-full bg-muted p-0.5"
      >
        {themeOptions.map((option) => {
          const selected = currentTheme === option.value;
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              title={`${option.label} theme`}
              aria-label={`${option.label} theme`}
              aria-pressed={selected}
              onClick={() => setTheme(option.value)}
              className={cn(
                "flex size-6 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-background hover:text-foreground",
              )}
            >
              <Icon className="size-3" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface AdminSidebarIdentity {
  name: string | null;
  email: string;
}

export function AdminSidebar({ admin }: { admin: AdminSidebarIdentity }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname, isMobile, setOpenMobile]);

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border bg-sidebar"
    >
      <SidebarHeader className="h-16 flex-row items-center gap-2 overflow-hidden border-b border-border px-3 py-0">
        <Link
          href="/admin"
          aria-label="Thrive admin overview"
          className="group/brand flex min-w-0 items-center gap-2.5 overflow-hidden rounded-xl p-1 outline-hidden ring-sidebar-ring transition-colors hover:bg-sidebar-accent/60 focus-visible:ring-2"
        >
          <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl">
            <Image
              src="/logo.png"
              alt=""
              width={36}
              height={36}
              priority
              className="size-9 rounded-xl object-cover"
            />
          </span>
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-heading text-lg font-semibold tracking-tight">
              Thrive
            </span>
            <span className="rounded-md border border-sidebar-border bg-sidebar-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Admin
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-2 py-3">
        {ADMIN_NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="gap-1 px-2 py-1">
            <p className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
              {group.label}
            </p>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const active = isAdminNavActive(pathname, item);
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                        className={cn(
                          itemClass,
                          "h-9",
                          active ? activeItemClass : idleItemClass,
                        )}
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                        >
                          <Icon
                            className={cn(
                              "size-4 transition-colors",
                              active && "text-sidebar-primary",
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-border p-2">
        <SidebarMenu className="gap-0.5">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Back to app"
              className={cn(itemClass, "h-9")}
            >
              <Link href="/dashboard">
                <ArrowLeft className="size-4 text-sidebar-primary" />
                <span className="truncate">Back to app</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <AdminThemeControl />
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarSeparator className="mx-1 my-1 bg-sidebar-border/70" />
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-1">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
            {getInitials(admin.name, admin.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium leading-tight">
              {admin.name?.trim() || "Admin"}
            </p>
            <p className="truncate text-[11px] leading-tight text-muted-foreground">
              {admin.email}
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
