"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import type { ReactNode, RefObject } from "react";
import { EASE_CLINICAL } from "@/lib/motion";

const FAILSAFE_MARGIN_PX = 60;

export function useSafeInView<T extends Element>(ref: RefObject<T | null>): boolean {
  const prefersReducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: "some" });
  const [failsafeVisible, setFailsafeVisible] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || inView || failsafeVisible) {
      return;
    }

    const checkPosition = () => {
      const node = ref.current;
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + FAILSAFE_MARGIN_PX) {
        setFailsafeVisible(true);
        return true;
      }
      return false;
    };

    if (checkPosition()) return;

    const rafId = window.requestAnimationFrame(() => {
      checkPosition();
    });

    const handleViewportChange = () => {
      checkPosition();
    };

    window.addEventListener("scroll", handleViewportChange, { passive: true });
    window.addEventListener("resize", handleViewportChange, { passive: true });
    window.addEventListener("hashchange", handleViewportChange, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleViewportChange);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("hashchange", handleViewportChange);
    };
  }, [ref, inView, failsafeVisible, prefersReducedMotion]);

  return Boolean(prefersReducedMotion || inView || failsafeVisible);
}

interface RevealSectionProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}

export function RevealSection({
  children,
  delay = 0,
  y = 12,
  duration = 0.4,
  className,
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isVisible = useSafeInView(ref);

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? false : { opacity: 0, y }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration, delay, ease: EASE_CLINICAL }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealStaggerProps {
  children: ReactNode;
  index: number;
  step?: number;
  y?: number;
  duration?: number;
  className?: string;
}

export function RevealStagger({
  children,
  index,
  step = 0.06,
  y = 12,
  duration = 0.4,
  className,
}: RevealStaggerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isVisible = useSafeInView(ref);

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? false : { opacity: 0, y }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration, delay: index * step, ease: EASE_CLINICAL }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealProps extends RevealSectionProps {
  wrapperClassName?: string;
}

export function Reveal({
  children,
  delay = 0,
  y = 12,
  duration = 0.4,
  className,
  wrapperClassName,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isVisible = useSafeInView(ref);

  if (wrapperClassName !== undefined) {
    return (
      <div ref={ref} className={wrapperClassName}>
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration, delay, ease: EASE_CLINICAL }
          }
          className={className}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <RevealSection delay={delay} y={y} duration={duration} className={className}>
      {children}
    </RevealSection>
  );
}
