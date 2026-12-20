"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CLINICAL_EASE } from "@/lib/motion";

export default function Template({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.28, ease: CLINICAL_EASE }
      }
    >
      {children}
    </motion.div>
  );
}
