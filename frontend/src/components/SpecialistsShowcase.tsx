"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { DoctorProfile } from "@/data/doctorsData";
import DoctorCard from "@/components/DoctorCard";
import { EASE_CLINICAL } from "@/lib/motion";
import { RevealSection, RevealStagger } from "@/components/motion";

interface SpecialistsShowcaseProps {
  doctors: DoctorProfile[];
  totalDoctorsCount: number;
}

export default function SpecialistsShowcase({
  doctors,
  totalDoctorsCount,
}: SpecialistsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const count = Math.max(1, doctors.length);
  const { scrollXProgress } = useScroll({
    container: scrollerRef,
    axis: "x",
  });
  const smoothScrollX = useSpring(scrollXProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });
  const progressScaleX = useTransform(smoothScrollX, [0, 1], [1 / count, 1]);

  const handleFilmstripScroll = () => {
    const container = scrollerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;
    const slides = Array.from(container.children) as HTMLElement[];

    let nearestIdx = 0;
    let nearestDist = Number.POSITIVE_INFINITY;
    slides.forEach((slide, idx) => {
      const rect = slide.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(center - containerCenter);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = idx;
      }
    });
    setActiveSlide((prev) => (prev === nearestIdx ? prev : nearestIdx));
  };

  return (
    <section className="py-16 md:py-24 bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)]">
      <div className="container">
        <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
              Physician Network
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.15] text-[var(--ink-primary)]">
              Featured Board-Certified Specialists
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)] mt-1.5 max-w-[58ch]">
              Book an in-clinic appointment or telehealth consultation directly with NY-licensed physicians.
            </p>
          </div>

          <Link
            href="/doctors"
            className="group btn-secondary text-sm min-h-[44px] self-start sm:self-auto shrink-0"
          >
            <span className="tabular-nums">View All {totalDoctorsCount} Specialists</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </RevealSection>

        {/* Desktop (>= 1024px): Clean 2-column grid */}
        <div className="hidden lg:grid lg:grid-cols-2 gap-5">
          {doctors.map((doctor, idx) => (
            <RevealStagger key={doctor.id || doctor._id} index={idx} className="h-full">
              <DoctorCard doctor={doctor} />
            </RevealStagger>
          ))}
        </div>

        {/* Mobile (< 1024px): Horizontal snap-scroll kinetic filmstrip */}
        <div className="lg:hidden">
          <div
            ref={scrollerRef}
            onScroll={handleFilmstripScroll}
            data-lenis-prevent
            aria-label="Featured specialists carousel"
            className="w-full overflow-x-auto snap-x snap-mandatory flex gap-3.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {doctors.map((doctor, idx) => {
              const isActive = idx === activeSlide;
              return (
                <div
                  key={doctor.id || doctor._id}
                  className="w-[90%] sm:w-[70%] shrink-0 snap-center"
                >
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? { scale: 1 }
                        : { scale: isActive ? 1 : 0.94 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.28, ease: EASE_CLINICAL }
                    }
                    className="h-full origin-center"
                  >
                    <DoctorCard doctor={doctor} />
                  </motion.div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex-1 h-[3px] rounded-full bg-[var(--border-hairline)] overflow-hidden">
              <motion.div
                data-testid="specialists-filmstrip-progress"
                style={{
                  scaleX: prefersReducedMotion ? (activeSlide + 1) / count : progressScaleX,
                }}
                className="h-full w-full origin-left rounded-full bg-[var(--accent)]"
              />
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
              {String(activeSlide + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          </div>
          <p className="text-[11px] text-[var(--ink-muted)] mt-1.5">
            Swipe to browse specialists
          </p>
        </div>
      </div>
    </section>
  );
}
