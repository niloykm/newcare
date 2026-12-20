"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import api from "@/lib/api";
import {
  ApiDoctorRecord,
  DoctorProfile,
  FALLBACK_DOCTORS,
  normalizeApiDoctor,
  selectFeaturedDoctors,
} from "@/data/doctorsData";
import { CLINICAL_FAQS } from "@/lib/careData";
import { CLINICAL_EASE, REVEAL_VIEWPORT, TACTILE_TAP } from "@/lib/motion";
import CareEstimatorWidget from "@/components/CareEstimatorWidget";
import CareMatrixSection from "@/components/CareMatrixSection";
import ClinicalProcessSection from "@/components/ClinicalProcessSection";
import SpecialistsShowcase from "@/components/SpecialistsShowcase";

const HERO_TRUST_STATS = [
  { value: "3–4 hr", label: "Same-day dispatch" },
  { value: "W-2 staff", label: "RNs & bonded aides" },
  { value: "NYS licensed", label: "HIPAA charted" },
] as const;

export default function Home() {
  const prefersReducedMotion = useReducedMotion();
  const [featuredDoctors, setFeaturedDoctors] = useState<DoctorProfile[]>(
    FALLBACK_DOCTORS.slice(0, 4)
  );
  const [totalDoctorsCount, setTotalDoctorsCount] = useState<number>(
    FALLBACK_DOCTORS.length
  );
  const [selectedServiceId, setSelectedServiceId] =
    useState<string>("skilled-nursing");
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
        const res = await api.get<{
          success?: boolean;
          doctors?: ApiDoctorRecord[];
        }>("/api/doctor/list");
        if (
          res.data?.success &&
          Array.isArray(res.data.doctors) &&
          res.data.doctors.length > 0
        ) {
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
    <div className="bg-[var(--nc-canvas)] text-[var(--nc-ink)]">
      {/* 1. Balanced Modern Clinical Hero */}
      <section className="relative bg-[var(--nc-canvas)] bg-[radial-gradient(ellipse_at_top_right,rgba(29,78,216,0.06),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.12),transparent_55%)] py-10 sm:py-14 lg:py-16">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 min-w-0">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0, ease: CLINICAL_EASE }}
              >
                <span className="badge-clinical badge-info">
                  Greater New York · NYS LHCSA-Aligned
                </span>
              </motion.div>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.06, ease: CLINICAL_EASE }}
                className="mt-5 font-display text-[2.5rem] sm:text-[3.25rem] lg:text-[3.625rem] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--nc-ink)]"
              >
                In-home nursing, coordinated by RNs.
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.12, ease: CLINICAL_EASE }}
                className="mt-5 text-base sm:text-[1.0625rem] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[46ch]"
              >
                Licensed nurses, W-2 caregivers, and board-certified physicians
                sharing one written care plan across Greater New York.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.18, ease: CLINICAL_EASE }}
                className="mt-7 flex flex-wrap items-center gap-3.5"
              >
                <motion.a
                  whileTap={TACTILE_TAP}
                  href="#estimator"
                  onClick={handleScrollToEstimator}
                  className="btn-primary min-h-[48px] px-6"
                >
                  <span>Book RN assessment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.a>
                <Link
                  href="/doctors"
                  className="btn-secondary min-h-[48px] px-6"
                >
                  Browse specialists
                </Link>
              </motion.div>

              <motion.dl
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.24, ease: CLINICAL_EASE }}
                className="mt-9 pt-6 border-t border-[var(--nc-border)] grid grid-cols-3 gap-4"
              >
                {HERO_TRUST_STATS.map((stat) => (
                  <div key={stat.value} className="min-w-0">
                    <dt className="text-[15px] sm:text-base font-bold tracking-[-0.02em] text-[var(--nc-ink)] tabular-nums">
                      {stat.value}
                    </dt>
                    <dd className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] mt-0.5 leading-snug">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </motion.dl>
            </div>

            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 16, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.42, delay: 0.14, ease: CLINICAL_EASE }}
              className="lg:col-span-6 min-w-0"
            >
              <div className="relative">
                <div className="group relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--nc-border)] shadow-[var(--nc-shadow-lg)] bg-[var(--nc-surface)]">
                  <Image
                    src="/images/hero-care.webp"
                    alt="Registered nurse reviewing a written care plan with a client at a sunlit wooden table"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>

                {/* Floating RN Coordination Pill Card */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.36,
                    delay: 0.28,
                    ease: CLINICAL_EASE,
                  }}
                  className="mt-3 sm:mt-0 sm:absolute sm:bottom-4 sm:left-4 sm:max-w-[320px] rounded-xl bg-[var(--nc-surface)] sm:bg-[var(--nc-surface)]/95 sm:backdrop-blur-md border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] sm:shadow-[var(--nc-shadow-md)] p-3.5 flex items-start gap-3"
                >
                  <span className="w-9 h-9 rounded-[10px] bg-[var(--nc-accent)] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[var(--nc-ink)] leading-snug">
                      RN Care Coordination Active
                    </p>
                    <p className="text-xs text-[var(--nc-ink-muted)] mt-0.5 leading-snug">
                      Same-day Tri-State dispatch · CMS-1500 LTCI ready
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Weekly Care Estimator */}
      <section
        id="estimator"
        className="bg-[var(--nc-surface)] border-y border-[var(--nc-border)] py-16 md:py-24 scroll-mt-[72px]"
      >
        <div className="container">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.4, ease: CLINICAL_EASE }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10"
          >
            <div>
              <span className="badge-clinical badge-info mb-3">
                Transparent Pricing
              </span>
              <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--nc-ink)]">
                Estimate weekly home care
              </h2>
            </div>
            <p className="text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[44ch]">
              Adjust care level, service area, shift length, and days per week
              for an immediate live estimate.
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.42, delay: 0.06, ease: CLINICAL_EASE }}
          >
            <CareEstimatorWidget
              selectedServiceId={selectedServiceId}
              onServiceChange={setSelectedServiceId}
              split
            />
          </motion.div>
        </div>
      </section>

      {/* 3. Services & Hourly Rates */}
      <section
        id="services"
        className="bg-[var(--nc-canvas)] py-16 md:py-24 scroll-mt-[72px]"
      >
        <div className="container">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.4, ease: CLINICAL_EASE }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10"
          >
            <div>
              <span className="badge-clinical badge-info mb-3">
                Care Programs
              </span>
              <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--nc-ink)]">
                Care tiers and hourly rates
              </h2>
            </div>
            <p className="text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[46ch]">
              Every in-home plan includes an RN clinical intake, written care
              schedule, and electronic shift charting.
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.42, delay: 0.06, ease: CLINICAL_EASE }}
          >
            <CareMatrixSection
              onLoadIntoEstimator={handleSelectServiceForEstimator}
            />
          </motion.div>
        </div>
      </section>

      {/* 4. RN Intake Process & Vetting */}
      <ClinicalProcessSection />

      {/* 5. Featured Board-Certified Specialists */}
      <SpecialistsShowcase
        doctors={featuredDoctors}
        totalDoctorsCount={totalDoctorsCount}
      />

      {/* 6. FAQ */}
      <section className="bg-[var(--nc-surface)] border-t border-[var(--nc-border)] py-16 md:py-24">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.4, ease: CLINICAL_EASE }}
              className="lg:col-span-4 min-w-0"
            >
              <span className="badge-clinical badge-info mb-3">FAQ</span>
              <h2 className="font-display text-[1.875rem] sm:text-[2.25rem] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--nc-ink)]">
                Clear answers before care begins
              </h2>
              <p className="mt-4 text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[38ch]">
                Need help planning a hospital discharge or verifying Long-Term
                Care Insurance paperwork? Reach our RN coordination desk
                directly.
              </p>
              <div className="mt-5">
                <Link href="/contact" className="nc-link text-[15px]">
                  <span>Contact care coordination</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.42, delay: 0.06, ease: CLINICAL_EASE }}
              className="lg:col-span-8 min-w-0 rounded-2xl bg-[var(--nc-canvas)] border border-[var(--nc-border)] divide-y divide-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] overflow-hidden"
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
                      className="w-full min-h-[60px] px-6 py-5 text-left flex items-center justify-between gap-4 text-[15.5px] font-semibold text-[var(--nc-ink)] hover:text-[var(--nc-accent-link)] transition-colors cursor-pointer"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[var(--nc-ink-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? "rotate-180 text-[var(--nc-accent-link)]"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id={panelId}
                      className="nc-accordion-grid"
                      data-open={isOpen ? "true" : "false"}
                    >
                      <div className="nc-accordion-inner">
                        <p className="px-6 pb-6 text-[15px] text-[var(--nc-ink-secondary)] leading-[1.65] max-w-[64ch]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
