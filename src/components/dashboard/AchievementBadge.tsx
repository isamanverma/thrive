"use client";

import { cn } from "@/lib/utils";

interface AchievementBadgeProps {
  icon: React.ReactNode;
  title: string;
  isUnlocked?: boolean;
}

export function AchievementBadge({
  icon,
  title,
  isUnlocked = true,
}: AchievementBadgeProps) {
  return (
    <div
      className={cn(
        "flex flex-shrink-0 flex-col items-center gap-2 text-center transition-opacity",
        !isUnlocked && "opacity-50",
      )}
    >
      <div
        className={cn(
          "relative flex size-16 items-center justify-center rounded-full transition-transform duration-300 hover:scale-105",
          isUnlocked
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            : "bg-muted text-muted-foreground",
        )}
      >
        <span className="relative flex items-center justify-center">
          {icon}
        </span>
      </div>
      <p
        className={cn(
          "text-sm font-semibold",
          isUnlocked ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {title}
      </p>
    </div>
  );
}
