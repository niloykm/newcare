"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import api from "@/lib/api";
import {
  ApiDoctorRecord,
  DoctorProfile,
  FALLBACK_DOCTORS,
  normalizeApiDoctor,
  selectFeaturedDoctors,
} from "@/data/doctorsData";
import { CLINICAL_FAQS } from "@/lib/careData";
import CareEstimatorWidget from "@/components/CareEstimatorWidget";
import CareMatrixSection from "@/components/CareMatrixSection";
import ClinicalProcessSection from "@/components/ClinicalProcessSection";
import SpecialistsShowcase from "@/components/SpecialistsShowcase";
import { CLINICAL_EASE, DURATION, EASE_CLINICAL } from "@/lib/motion";
import { MaskedText, RevealSection } from "@/components/motion";

export default function Home() {
  const prefersReducedMotion = useReducedMotion();
  const [featuredDoctors, setFeaturedDoctors] = useState<DoctorProfile[]>(
    FALLBACK_DOCTORS.slice(0, 4)
  );
  const [totalDoctorsCount, setTotalDoctorsCount] = useState<number>(FALLBACK_DOCTORS.length);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("skilled-nursing");
  const [openFaqId, setOpenFaqId] = useState<string | null>(CLINICAL_FAQS[0].id);

  useEffect(() => {
    const handleHashOnLoad = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const target = document.getElementById(hash);
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    };

    handleHashOnLoad();
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get<{ success?: boolean; doctors?: ApiDoctorRecord[] }>(
          "/api/doctor/list"
        );
        if (res.data?.success && Array.isArray(res.data.doctors) && res.data.doctors.length > 0) {
          const normalized = res.data.doctors.map((raw, idx) => {
            const match =
              FALLBACK_DOCTORS.find((f) => f.id === raw._id || f.id === raw.id) ||
              FALLBACK_DOCTORS[idx % FALLBACK_DOCTORS.length];
            return normalizeApiDoctor(raw, match);
          });
          setTotalDoctorsCount(normalized.length);
          setFeaturedDoctors(selectFeaturedDoctors(normalized, 4));
        }
      } catch {
        // Fallback verified doctors remain active
      }
    };
    fetchDoctors();
  }, []);

  const handleScrollToEstimator = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.history.replaceState(null, "", "/#estimator");
    const el = document.getElementById("estimator");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectServiceForEstimator = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    window.history.replaceState(null, "", "/#estimator");
    const el = document.getElementById("estimator");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* 1. Editorial Hero */}
      <section className="relative overflow-hidden bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] py-12 sm:py-16 lg:py-24">
        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Left: Editorial copy */}
            <div className="lg:col-span-6 space-y-6 lg:pt-2">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: DURATION.base, ease: CLINICAL_EASE }}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]"
              >
                RN-Supervised In-Home Nursing &amp; Specialist Care
              </motion.p>

              <MaskedText
                as="h1"
                lines={[
                  "In-home nursing and",
                  "specialist care,",
                  "coordinated by RNs",
                ]}
                delay={0.04}
                className="font-display text-[2.5rem] sm:text-[3.25rem] lg:text-[4rem] font-normal tracking-[-0.03em] leading-[1.05] text-[var(--ink-primary)]"
              />

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  delay: 0.16,
                  ease: CLINICAL_EASE,
                }}
                className="text-base text-[var(--ink-secondary)] leading-[1.65] max-w-[46ch]"
              >
                Licensed nurses, certified caregivers, and board-certified physicians
                working from one shared care plan. Transparent hourly rates, W-2 vetted
                staff, and RN oversight without lock-in contracts.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  delay: 0.22,
                  ease: CLINICAL_EASE,
                }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
              >
                <motion.a
                  href="#estimator"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleScrollToEstimator}
                  className="group btn-primary px-6 py-3 min-h-[48px] text-sm font-semibold"
                >
                  <span>Book RN Assessment</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.a>
                <motion.div whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/doctors"
                    className="btn-secondary px-6 py-3 min-h-[48px] w-full sm:w-auto text-sm font-semibold"
                  >
                    Browse Specialists
                  </Link>
                </motion.div>
              </motion.div>

              <motion.ul
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.base,
                  delay: 0.28,
                  ease: CLINICAL_EASE,
                }}
                className="pt-5 border-t border-[var(--border-hairline)] space-y-3 text-sm"
              >
                <li className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      Same-day RN dispatch
                    </span>
                    <span className="block text-xs text-[var(--ink-secondary)]">
                      3–4 hr urgent coverage across Greater NY
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      Background-vetted clinicians
                    </span>
                    <span className="block text-xs text-[var(--ink-secondary)]">
                      NYS primary-source license &amp; federal screening
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      LTC insurance documentation
                    </span>
                    <span className="block text-xs text-[var(--ink-secondary)]">
                      Itemized CMS-1500 invoices &amp; shift logs
                    </span>
                  </div>
                </li>
              </motion.ul>
            </div>

            {/* Right: Hero image */}
            <div className="lg:col-span-6">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: DURATION.slow,
                  delay: 0.14,
                  ease: CLINICAL_EASE,
                }}
                className="relative"
              >
                <Image
                  src="/images/hero-care.webp"
                  alt="RN reviewing a care plan with a client"
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  className="rounded-xl border border-[var(--border-hairline)] object-cover object-center shadow-[var(--shadow-xs)]"
                  loading="eager"
                  priority
                  unoptimized
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Care Estimator */}
      <section id="estimator" className="py-16 md:py-24 bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] scroll-mt-24">
        <div className="container">
          <RevealSection className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
              Care Cost Estimator
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.15] text-[var(--ink-primary)]">
              Transparent hourly rates, no surprises
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)] mt-2 max-w-[58ch]">
              Adjust care level, shift length, and days per week for an immediate weekly estimate.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <CareEstimatorWidget
                selectedServiceId={selectedServiceId}
                onServiceChange={setSelectedServiceId}
                split
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Clinical Care Matrix */}
      <section
        id="services"
        className="py-16 md:py-24 bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)] scroll-mt-24"
      >
        <div className="container">
          <RevealSection className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
              Services &amp; Pricing
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.15] text-[var(--ink-primary)]">
              Transparent hourly care and physician visits
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)] mt-2 max-w-[58ch]">
              Every in-home plan includes an RN clinical intake, written care schedule,
              and Family Portal shift charting with zero surprise fees.
            </p>
          </RevealSection>

          <CareMatrixSection onLoadIntoEstimator={handleSelectServiceForEstimator} />
        </div>
      </section>

      {/* 3. Scroll-Drawn RN Intake Spine & Clinical Governance Ledger */}
      <ClinicalProcessSection />

      {/* 4. Featured Board-Certified Specialists (2-col grid desktop / Kinetic Filmstrip mobile) */}
      <SpecialistsShowcase
        doctors={featuredDoctors}
        totalDoctorsCount={totalDoctorsCount}
      />

      {/* 5. Clinical FAQ & Direct Intake Link */}
      <section className="bg-[var(--bg-surface)] py-16 md:py-24">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <RevealSection className="lg:col-span-4 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                Common Questions
              </p>
              <h2 className="font-display text-2xl sm:text-[1.75rem] font-normal tracking-[-0.02em] leading-[1.18] text-[var(--ink-primary)]">
                Clear answers before care begins
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] leading-[1.62] max-w-[42ch]">
                Need help planning a hospital discharge or verifying Long-Term Care
                Insurance paperwork? Reach our RN coordination desk directly.
              </p>
              <div className="pt-1">
                <Link href="/contact" className="group btn-secondary text-sm min-h-[44px]">
                  <span>Contact Care Coordination</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </RevealSection>

            <RevealSection
              delay={0.08}
              className="lg:col-span-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"
            >
              {CLINICAL_FAQS.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full min-h-[52px] py-5 text-left flex items-center justify-between gap-4 text-sm sm:text-base font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? "rotate-180 text-[var(--accent)]"
                            : "text-[var(--ink-muted)]"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key={panelId}
                          id={panelId}
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { duration: 0.25, ease: EASE_CLINICAL }
                          }
                          className="overflow-hidden"
                        >
                          <div className="pb-5 text-sm text-[var(--ink-secondary)] leading-[1.65] pr-8 max-w-[65ch]">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </RevealSection>
          </div>
        </div>
      </section>
    </div>
  );
}
