"use client";

import { useState } from "react";
import {
  Activity,
  Dumbbell,
  Flame,
  HeartPulse,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export interface ExerciseThumbnailProps {
  image?: string | null;
  alt: string;
  className?: string;
  name?: string;
  category?: string;
  muscleGroup?: string | null;
}

interface FallbackTone {
  icon: LucideIcon;
  background: string;
  iconColor: string;
  blob: string;
}

const TONES: Record<string, FallbackTone> = {
  emerald: {
    icon: Sparkles,
    background:
      "bg-gradient-to-br from-emerald-500/25 via-teal-400/10 to-transparent",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    blob: "bg-emerald-400/25",
  },
  rose: {
    icon: HeartPulse,
    background:
      "bg-gradient-to-br from-rose-500/25 via-orange-400/10 to-transparent",
    iconColor: "text-rose-600 dark:text-rose-400",
    blob: "bg-rose-400/25",
  },
  amber: {
    icon: Flame,
    background:
      "bg-gradient-to-br from-amber-500/25 via-orange-400/10 to-transparent",
    iconColor: "text-amber-600 dark:text-amber-400",
    blob: "bg-amber-400/25",
  },
  violet: {
    icon: Target,
    background:
      "bg-gradient-to-br from-violet-500/25 via-fuchsia-400/10 to-transparent",
    iconColor: "text-violet-600 dark:text-violet-400",
    blob: "bg-violet-400/25",
  },
  sky: {
    icon: Activity,
    background:
      "bg-gradient-to-br from-sky-500/25 via-blue-400/10 to-transparent",
    iconColor: "text-sky-600 dark:text-sky-400",
    blob: "bg-sky-400/25",
  },
  indigo: {
    icon: Dumbbell,
    background:
      "bg-gradient-to-br from-indigo-500/25 via-blue-400/10 to-transparent",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    blob: "bg-indigo-400/25",
  },
  primary: {
    icon: Dumbbell,
    background:
      "bg-gradient-to-br from-primary/25 via-primary/10 to-transparent",
    iconColor: "text-primary",
    blob: "bg-primary/20",
  },
};

function toneKeyForExercise(
  name?: string,
  category?: string,
  muscleGroup?: string | null,
): keyof typeof TONES {
  const text = `${name ?? ""} ${category ?? ""} ${muscleGroup ?? ""}`.toLowerCase();
  if (
    /warm.?up|mobility|stretch|yoga|flexib|flow|recovery|cooldown|balance/.test(
      text,
    )
  ) {
    return "emerald";
  }
  if (/core|ab(s|dominal)?\b|oblique|plank|crunch|twist|sit.?up|leg raise|dead bug|waist/.test(text)) {
    return "violet";
  }
  if (/cardio|run|jog|bike|cycle|jump|burpee|skater|rope|rower|elliptical|walk|sprint/.test(text)) {
    return "rose";
  }
  if (/hiit|fat.?burn|explosive|thruster|metcon/.test(text)) {
    return "amber";
  }
  if (category?.toLowerCase() === "cardio") return "rose";
  if (category?.toLowerCase() === "hiit") return "amber";
  if (
    category?.toLowerCase() === "flexibility" ||
    category?.toLowerCase() === "mobility"
  ) {
    return "emerald";
  }
  if (/leg|squat|lunge|glute|calf|hamstring|quad|hip|step.?up/.test(text)) {
    return "sky";
  }
  if (/back|lat|row|pull|curl|bicep|trapezius|trap\b/.test(text)) {
    return "indigo";
  }
  return "primary";
}

/** Local 180×180 dataset thumbnail with a polished category-aware fallback. */
export function ExerciseThumbnail({
  image,
  alt,
  className,
  name,
  category,
  muscleGroup,
}: ExerciseThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) {
    const tone = TONES[toneKeyForExercise(name, category, muscleGroup)];
    const Icon = tone.icon;
    return (
      <span
        aria-hidden="true"
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden",
          tone.background,
          className,
        )}
      >
        <span
          className={cn(
            "pointer-events-none absolute -right-[18%] -top-[24%] size-[68%] rounded-full opacity-80",
            tone.blob,
          )}
        />
        <span
          className={cn(
            "pointer-events-none absolute -bottom-[30%] -left-[16%] size-[62%] rounded-full opacity-60",
            tone.blob,
          )}
        />
        <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1px)] bg-[size:10px_10px] opacity-35 dark:bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)]" />
        <span className="relative flex aspect-square h-[47%] max-h-14 max-w-14 items-center justify-center rounded-[30%] border border-white/70 bg-white/80 shadow-[0_6px_16px_-10px_rgba(0,0,0,0.35)] backdrop-blur-sm dark:border-white/15 dark:bg-white/10">
          <Icon
            className={cn("size-1/2", tone.iconColor)}
            strokeWidth={2.2}
          />
        </span>
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image}
      alt={alt}
      width={180}
      height={180}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("shrink-0 bg-white object-contain", className)}
    />
  );
}
