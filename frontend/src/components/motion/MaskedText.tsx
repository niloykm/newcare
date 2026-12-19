"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE_CLINICAL } from "@/lib/motion";

interface MaskedTextProps {
  lines: string[];
  as?: "h1" | "h2" | "p";
  className?: string;
  delay?: number;
}

export function MaskedText({
  lines,
  as = "h1",
  className,
  delay = 0,
}: MaskedTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span
          key={`${i}-${line}`}
          className="block overflow-hidden pb-[0.06em] -mb-[0.06em]"
        >
          <motion.span
            className="block"
            initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.56, delay: delay + i * 0.07, ease: EASE_CLINICAL }
            }
          >
            {line}
            {i < lines.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
