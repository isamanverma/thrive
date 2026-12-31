"use client";

import {
  Accessibility,
  Activity,
  Bell,
  CalendarDays,
  Check,
  Command,
  Contrast,
  Dumbbell,
  Focus,
  Home,
  Keyboard,
  Link2,
  Mail,
  MessageCircle,
  Monitor,
  Moon,
  Plus,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  Type,
  Utensils,
  Wind,
  type LucideIcon,
} from "lucide-react";

import type { MiuIconName } from "@/lib/miu/types";

const ICONS: Record<MiuIconName, LucideIcon> = {
  sparkles: Sparkles,
  home: Home,
  utensils: Utensils,
  calendar: CalendarDays,
  dumbbell: Dumbbell,
  "trending-up": TrendingUp,
  settings: Settings,
  accessibility: Accessibility,
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  type: Type,
  contrast: Contrast,
  wind: Wind,
  link: Link2,
  focus: Focus,
  mail: Mail,
  bell: Bell,
  search: Search,
  plus: Plus,
  scale: Scale,
  check: Check,
  keyboard: Keyboard,
  command: Command,
  activity: Activity,
  message: MessageCircle,
  shield: ShieldCheck,
};

export function MiuIcon({
  name,
  className,
}: {
  name: MiuIconName;
  className?: string;
}) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
