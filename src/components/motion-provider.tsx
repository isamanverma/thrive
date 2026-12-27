"use client";

import { MotionConfig } from "motion/react";

/** Respects the user's prefers-reduced-motion setting for all motion components. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
