"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  /** The value to display. */
  value: number;
  /** The number of decimal places to show. */
  decimalPlaces?: number;
}

function formatNumber(value: number, decimalPlaces: number) {
  return Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(Number(value.toFixed(decimalPlaces)));
}

export function NumberTicker({
  value,
  className,
  decimalPlaces = 0,
  ...props
}: NumberTickerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [tickedValue, setTickedValue] = useState(value);
  const previousValueRef = useRef(value);

  useEffect(() => {
    const from = previousValueRef.current;
    previousValueRef.current = value;
    if (
      shouldReduceMotion ||
      !Number.isFinite(value) ||
      !Number.isFinite(from) ||
      from === value
    ) {
      return;
    }

    let frame = 0;
    const startedAt = performance.now();
    const duration = 420;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setTickedValue(from + (value - from) * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTickedValue(value);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, shouldReduceMotion]);

  const displayValue =
    shouldReduceMotion || !Number.isFinite(value) ? value : tickedValue;

  return (
    <span
      className={cn(
        "inline-block tabular-nums tracking-wider text-black dark:text-white",
        className,
      )}
      {...props}
    >
      {formatNumber(displayValue, decimalPlaces)}
    </span>
  );
}
