import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Clock,
  LayoutDashboard,
  Mail,
  ScrollText,
  Server,
  Users,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: "Monitor",
    items: [
      {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
        exact: true,
      },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Support",
    items: [
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Logs", href: "/admin/logs", icon: ScrollText },
      { label: "Emails", href: "/admin/emails", icon: Mail },
      { label: "Cron", href: "/admin/cron", icon: Clock },
    ],
  },
  {
    label: "System",
    items: [{ label: "System", href: "/admin/system", icon: Server }],
  },
];

export function isAdminNavActive(pathname: string, item: AdminNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
