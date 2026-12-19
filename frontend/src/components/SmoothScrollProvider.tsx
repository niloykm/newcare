"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let rafId: number | null = null;

    const destroyLenis = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      document.documentElement.classList.remove("lenis");
    };

    const startLenis = () => {
      destroyLenis();
      if (mediaQuery.matches) {
        return;
      }

      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
      });

      document.documentElement.classList.add("lenis");

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    };

    startLenis();
    mediaQuery.addEventListener("change", startLenis);

    return () => {
      mediaQuery.removeEventListener("change", startLenis);
      destroyLenis();
    };
  }, []);

  return <>{children}</>;
}
