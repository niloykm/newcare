"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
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

export default function Home() {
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
    <div className="bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* 1. Editorial Hero */}
      <section className="bg-[var(--color-paper)] pt-8 pb-20 sm:py-14 lg:py-0 lg:min-h-[calc(100svh-72px)] lg:flex lg:items-center">
        <div className="container lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 min-w-0">
              <h1 className="font-display text-[2.75rem] sm:text-[3.5rem] lg:text-[4.25rem] font-normal leading-[1.02] tracking-[-0.015em] text-[var(--color-ink)]">
                In-home nursing, coordinated by RNs.
              </h1>

              <p className="mt-5 text-base sm:text-[1.0625rem] text-[var(--color-ink-2)] leading-[1.55] max-w-[36ch]">
                Licensed nurses, caregivers, and physicians sharing one care plan
                across New York.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href="#estimator"
                  onClick={handleScrollToEstimator}
                  className="btn-primary"
                >
                  Book RN assessment
                </a>
                <Link
                  href="/doctors"
                  className="loom-link text-[15px] text-[var(--color-ink)]"
                >
                  Browse specialists
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <figure className="loom-photo loom-scene m-0">
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-[var(--color-paper-2)]">
                  <Image
                    src="/images/hero-care.webp"
                    alt="Registered nurse reviewing a written care plan with a client at a sunlit wooden table"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover object-center"
                  />
                </div>
                <figcaption className="mt-3 text-sm font-medium text-[var(--color-muted)]">
                  Same-day RN dispatch across Greater New York, with itemized
                  CMS-1500 documentation for Long-Term Care Insurance.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Weekly Care Specification Ledger (Estimator) */}
      <section
        id="estimator"
        className="bg-[var(--color-paper-2)] border-y border-[var(--color-rule)] py-16 md:py-24 scroll-mt-[72px]"
      >
        <div className="container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
            <h2 className="font-display text-[2.25rem] sm:text-[2.75rem] font-normal leading-[1.04] text-[var(--color-ink)]">
              Estimate weekly home care
            </h2>
            <p className="text-base text-[var(--color-muted)] leading-[1.55] max-w-[44ch]">
              Adjust care level, service area, shift length, and days per week
              for an immediate weekly schedule.
            </p>
          </div>

          <CareEstimatorWidget
            selectedServiceId={selectedServiceId}
            onServiceChange={setSelectedServiceId}
            split
          />
        </div>
      </section>

      {/* 3. Services and Hourly Rates */}
      <section
        id="services"
        className="bg-[var(--color-paper)] py-16 md:py-24 scroll-mt-[72px]"
      >
        <div className="container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
            <h2 className="font-display text-[2.25rem] sm:text-[2.75rem] font-normal leading-[1.04] text-[var(--color-ink)]">
              Care tiers and hourly rates
            </h2>
            <p className="text-base text-[var(--color-muted)] leading-[1.55] max-w-[46ch]">
              Every in-home plan includes an RN clinical intake, written care
              schedule, and electronic shift charting.
            </p>
          </div>

          <CareMatrixSection
            onLoadIntoEstimator={handleSelectServiceForEstimator}
          />
        </div>
      </section>

      {/* 4. RN Intake Time-Scale and Vetting Ledger */}
      <ClinicalProcessSection />

      {/* 5. Featured Board-Certified Specialists */}
      <SpecialistsShowcase
        doctors={featuredDoctors}
        totalDoctorsCount={totalDoctorsCount}
      />

      {/* 6. Common Questions */}
      <section className="bg-[var(--color-paper-2)] border-t border-[var(--color-rule)] py-16 md:py-24">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 min-w-0">
              <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-normal leading-[1.05] text-[var(--color-ink)]">
                Clear answers before care begins
              </h2>
              <p className="mt-4 text-base text-[var(--color-ink-2)] leading-[1.55] max-w-[38ch]">
                Need help planning a hospital discharge or verifying Long-Term
                Care Insurance paperwork? Reach our RN coordination desk
                directly.
              </p>
              <div className="mt-5">
                <Link
                  href="/contact"
                  className="loom-link text-[15px] text-[var(--color-ink)]"
                >
                  Contact care coordination
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 min-w-0 border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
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
                      className="w-full min-h-[56px] py-5 text-left flex items-center justify-between gap-4 text-base font-medium text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors cursor-pointer"
                    >
                      <span>{item.question}</span>
                      <Plus
                        className={`w-4 h-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? "rotate-45 text-[var(--color-accent-link)]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="pb-6 text-base text-[var(--color-ink-2)] leading-[1.6] max-w-[62ch]"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
