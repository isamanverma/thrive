"use client";

import { useState } from "react";
import { Dumbbell } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ExerciseThumbnailProps {
  image?: string | null;
  alt: string;
  className?: string;
}

/** Local 180×180 dataset thumbnail with a graceful icon fallback. */
export function ExerciseThumbnail({
  image,
  alt,
  className,
}: ExerciseThumbnailProps) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/50 text-muted-foreground",
          className,
        )}
      >
        <Dumbbell className="size-1/2" />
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
      className={cn(
        "shrink-0 rounded-xl border border-border/50 bg-muted/30 object-cover",
        className,
      )}
    />
  );
}
