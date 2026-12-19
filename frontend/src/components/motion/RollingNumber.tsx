"use client";

import { useEffect } from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ROLLING_NUMBER_SPRING } from "@/lib/motion";

interface RollingNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function RollingNumber({
  value,
  prefix = "",
  suffix = "",
  className,
}: RollingNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const spring = useSpring(value, ROLLING_NUMBER_SPRING);
  const display = useTransform(
    spring,
    (latest) => `${prefix}${Math.round(latest).toLocaleString("en-US")}${suffix}`
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      spring.jump(value);
    } else {
      spring.set(value);
    }
  }, [value, prefersReducedMotion, spring]);

  return (
    <motion.span className={`font-mono tabular-nums ${className ?? ""}`}>
      {display}
    </motion.span>
  );
}
