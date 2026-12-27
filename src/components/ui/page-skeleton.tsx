"use client";

import type { ReactNode } from "react";
import { registerBones } from "boneyard-js";
import { configureBoneyard, Skeleton } from "boneyard-js/react";

import { BONE_MAP, type BoneName } from "@/bones";
import { cn } from "@/lib/utils";

let configured = false;
function ensureBoneyardConfigured() {
  if (configured || typeof window === "undefined") return;
  configured = true;
  registerBones(BONE_MAP);
  configureBoneyard({
    color: "#ececec",
    darkColor: "#2c2c2c",
    animate: "shimmer",
    shimmerColor: "#f7f7f7",
    darkShimmerColor: "#3a3a3a",
    speed: "1.8s",
    transition: 160,
  });
}

interface PageSkeletonProps {
  name: BoneName;
  className?: string;
  fallback?: ReactNode;
}

/**
 * Pixel-perfect loading skeleton powered by boneyard-js.
 * Uses the page-viewport breakpoint so app-shell widths (sidebar + content)
 * match the captured bones at 375 / 768 / 1280.
 */
export function PageSkeleton({ name, className, fallback }: PageSkeletonProps) {
  ensureBoneyardConfigured();
  return (
    <Skeleton
      name={name}
      loading
      select="viewport"
      initialBones={BONE_MAP[name]}
      transition={160}
      className={cn("w-full", className)}
      fallback={
        fallback ?? (
          <div
            aria-hidden="true"
            className="min-h-[60vh] w-full rounded-2xl bg-muted/35"
          />
        )
      }
    >
      {null}
    </Skeleton>
  );
}
