"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useUser } from "@clerk/nextjs";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ChefHat,
  Dumbbell,
  LayoutDashboard,
  Monitor,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  TrendingUp,
} from "lucide-react";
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
import {
  getSettingsSectionFromPath,
  isSettingsPath,
  SETTINGS_SECTIONS,
} from "@/components/dashboard/settings/settingsNav";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { cn } from "@/lib/utils";

type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  exact?: boolean;
};

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  { title: "Meal Plans", url: "/dashboard/meal-plans", icon: ChefHat },
  { title: "Exercise Plans", url: "/dashboard/exercise-plans", icon: Dumbbell },
  {
    title: "Progress Tracker",
    url: "/dashboard/progress-tracker",
    icon: TrendingUp,
  },
];

const adminNavItem: NavItem = {
  title: "Admin",
  url: "/admin",
  icon: ShieldCheck,
};

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeValue = (typeof themeOptions)[number]["value"];

const itemClass =
  "group/nav-item relative gap-3 rounded-xl px-2.5 text-sm font-medium transition-all duration-200";
const activeItemClass =
  "bg-sidebar-accent text-sidebar-primary hover:bg-sidebar-accent hover:text-sidebar-primary";
const idleItemClass =
  "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground";

function isActivePath(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.url;
  return pathname === item.url || pathname.startsWith(`${item.url}/`);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "T";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

function SidebarLink({
  item,
  pathname,
}: {
  item: NavItem;
  pathname: string;
}) {
  const active = isActivePath(pathname, item);
  const Icon = item.icon;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={item.title}
        className={cn(
          itemClass,
          "h-10",
          active ? activeItemClass : idleItemClass,
        )}
      >
        <Link href={item.url} aria-current={active ? "page" : undefined}>
          <Icon
            className={cn(
              "size-4 transition-colors",
              active && "text-sidebar-primary",
            )}
          />
          <span className="truncate">{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function ThemeControl() {
  const { theme, setTheme } = useTheme();
  const { updatePreferences } = useUserPreferences();

  const currentTheme: ThemeValue = themeOptions.some(
    (option) => option.value === theme,
  )
    ? (theme as ThemeValue)
    : "system";
  const activeOption =
    themeOptions.find((option) => option.value === currentTheme) ??
    themeOptions[2];
  const ActiveThemeIcon = activeOption.icon;

  const handleThemeChange = (nextTheme: ThemeValue) => {
    // Update the UI immediately; sync the preference in the background.
    setTheme(nextTheme);
    void updatePreferences({ theme: nextTheme });
  };

  return (
    <SidebarMenuItem>
      <div className="flex h-9 items-center justify-between gap-2 px-2.5 text-sm font-medium text-muted-foreground">
        <span className="flex items-center gap-3">
          <ActiveThemeIcon className="size-4 text-sidebar-primary" />
          <span>Theme</span>
        </span>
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
                onClick={() => handleThemeChange(option.value)}
                className={cn(
                  "flex size-7 items-center justify-center rounded-full transition-all outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-background hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
              </button>
            );
          })}
        </div>
      </div>
    </SidebarMenuItem>
  );
}

function ProfileCard() {
  const { user } = useUser();
  const displayName =
    user?.fullName?.trim() || user?.firstName || "Account";
  const email = user?.primaryEmailAddress?.emailAddress;
  const initials = getInitials(displayName);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        tooltip={`Settings — ${displayName}`}
        className={cn(
          itemClass,
          "h-14 gap-3 px-2.5 py-2 text-sidebar-foreground hover:bg-sidebar-accent group-data-[collapsible=icon]:p-0!",
        )}
      >
        <Link
          href="/dashboard/settings"
          aria-label={`Open settings — ${displayName}`}
        >
          <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary transition-colors group-hover/nav-item:bg-primary/15">
            {initials}
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-sidebar bg-sidebar text-muted-foreground transition-colors group-hover/nav-item:text-primary"
            >
              <Settings className="size-2.5" strokeWidth={2.25} />
            </span>
          </span>
          <span className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium leading-tight">
              {displayName}
            </span>
            <span className="flex items-center gap-1 truncate text-xs font-normal leading-tight text-muted-foreground">
              {email || "View your account"}
            </span>
          </span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function SettingsSidebar({ pathname }: { pathname: string }) {
  const activeSection = getSettingsSectionFromPath(pathname);
  const groups = ["Personal", "App"] as const;

  return (
    <>
      <SidebarHeader className="h-16 flex-row items-center gap-2 overflow-hidden border-b border-border px-3 py-0">
        <Link
          href="/dashboard"
          aria-label="Back to main app"
          className="group/back flex min-w-0 w-full items-center gap-2.5 rounded-xl p-1.5 outline-hidden ring-sidebar-ring transition-colors hover:bg-sidebar-accent/60 focus-visible:ring-2"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-sidebar-border bg-background text-muted-foreground transition-colors group-hover/back:text-foreground">
            <ArrowLeft className="size-4" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold leading-tight">
              Back to app
            </span>
            <span className="truncate text-[11px] font-normal leading-tight text-muted-foreground">
              Settings
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-3 py-4">
        {groups.map((group) => (
          <SidebarGroup key={group} className="gap-1 px-2 py-0">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
              {group}
            </p>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {SETTINGS_SECTIONS.filter((item) => item.group === group).map(
                  (item) => {
                    const active = item.id === activeSection;
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.label}
                          className={cn(
                            itemClass,
                            "h-10",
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
                  },
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </>
  );
}

export function AppSidebar({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const settingsMode = isSettingsPath(pathname);

  // Close the mobile drawer after navigating.
  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname, isMobile, setOpenMobile]);

  if (settingsMode) {
    return (
      <Sidebar
        collapsible="icon"
        className="border-r border-border bg-sidebar"
      >
        <SettingsSidebar pathname={pathname} />
      </Sidebar>
    );
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border bg-sidebar"
    >
      <SidebarHeader className="h-16 flex-row items-center gap-2 overflow-hidden border-b border-border px-3 py-0">
        <Link
          href="/dashboard"
          aria-label="Thrive dashboard"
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
          <span className="truncate font-heading text-lg font-semibold tracking-tight">
            Thrive
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-1 py-2">
        <SidebarGroup className="gap-1 py-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item) => (
                <SidebarLink key={item.title} item={item} pathname={pathname} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-border p-2">
        <SidebarMenu className="gap-0.5">
          {isAdmin ? (
            <SidebarLink item={adminNavItem} pathname={pathname} />
          ) : null}
          <ThemeControl />
        </SidebarMenu>
        <SidebarSeparator className="mx-1 my-1.5 bg-sidebar-border/70" />
        <SidebarMenu className="gap-0.5">
          <ProfileCard />
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
