"use client";

import { useEffect, useRef } from "react";
import { CLINICAL_TOKENS } from "@/lib/tokens";

function readThemeColors() {
  const root = document.documentElement;
  const theme = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const fallback = CLINICAL_TOKENS[theme];
  const styles = window.getComputedStyle(root);
  const accent = styles.getPropertyValue("--color-accent").trim() || fallback.accent;
  const borderHairline =
    styles.getPropertyValue("--color-rule").trim() || fallback.borderHairline;
  return { theme, accent, borderHairline };
}

export function AmbientHeroField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let colors = readThemeColors();
    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let isVisible = true;
    let isPageVisible = document.visibilityState === "visible";
    let startTime = performance.now();

    const drawFrame = (elapsedSec: number) => {
      if (width === 0 || height === 0) return;

      ctx.clearRect(0, 0, width, height);

      const isDark = colors.theme === "dark";
      const isMobile = width < 640;

      // Calm botanical dot lattice
      const spacing = isMobile ? 28 : 34;
      const dotRadius = isMobile ? 1 : 1.15;
      ctx.fillStyle = colors.borderHairline;
      ctx.globalAlpha = isDark ? 0.42 : 0.65;

      for (let y = spacing * 0.5; y < height; y += spacing) {
        const rowShift = Math.sin(elapsedSec * 0.35 + y * 0.015) * 1.2;
        for (let x = spacing * 0.5; x < width; x += spacing) {
          ctx.beginPath();
          ctx.arc(x + rowShift, y, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3 slow-breathing clinical sine-wave hairline contours
      const waves = [
        {
          baseY: height * 0.28,
          amplitude: isMobile ? 14 : 22,
          freq: isMobile ? 0.0065 : 0.0038,
          speed: 0.32,
          phase: 0,
          alpha: isDark ? 0.14 : 0.13,
          stroke: colors.accent,
        },
        {
          baseY: height * 0.56,
          amplitude: isMobile ? 18 : 28,
          freq: isMobile ? 0.0052 : 0.0031,
          speed: 0.24,
          phase: 2.1,
          alpha: isDark ? 0.11 : 0.11,
          stroke: colors.accent,
        },
        {
          baseY: height * 0.8,
          amplitude: isMobile ? 12 : 20,
          freq: isMobile ? 0.0072 : 0.0044,
          speed: 0.28,
          phase: 4.3,
          alpha: isDark ? 0.16 : 0.18,
          stroke: colors.borderHairline,
        },
      ];

      ctx.lineWidth = 1;
      for (const wave of waves) {
        const breathingAmp =
          wave.amplitude * (0.9 + 0.1 * Math.sin(elapsedSec * 0.55 + wave.phase));
        ctx.strokeStyle = wave.stroke;
        ctx.globalAlpha = wave.alpha;
        ctx.beginPath();
        const step = isMobile ? 8 : 10;
        for (let x = 0; x <= width + step; x += step) {
          const y =
            wave.baseY +
            Math.sin(x * wave.freq + elapsedSec * wave.speed + wave.phase) *
              breathingAmp +
            Math.cos(x * wave.freq * 0.5 - elapsedSec * 0.18) * (breathingAmp * 0.25);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(reduceMotionQuery.matches ? 0 : (performance.now() - startTime) / 1000);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      drawFrame((now - startTime) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      const shouldPlay = !reduceMotionQuery.matches && isVisible && isPageVisible;
      if (shouldPlay && rafId === null) {
        startTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldPlay) {
        stopLoop();
        drawFrame(0);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      colors = readThemeColors();
      drawFrame(reduceMotionQuery.matches ? 0 : (performance.now() - startTime) / 1000);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState === "visible";
      syncPlayback();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleMotionPrefChange = () => {
      syncPlayback();
    };
    reduceMotionQuery.addEventListener("change", handleMotionPrefChange);

    resize();
    syncPlayback();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reduceMotionQuery.removeEventListener("change", handleMotionPrefChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
