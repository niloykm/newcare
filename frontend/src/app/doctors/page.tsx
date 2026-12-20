"use client";

import { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Search,
  X,
  Stethoscope,
  Video,
  MapPin,
  RefreshCw,
} from "lucide-react";
import api from "@/lib/api";
import {
  ApiDoctorRecord,
  DoctorProfile,
  FALLBACK_DOCTORS,
  matchesSpecialty,
  normalizeApiDoctor,
} from "@/data/doctorsData";
import DoctorCard from "@/components/DoctorCard";
import {
  RevealSection,
  RevealStagger,
  SHARED_PILL_SPRING,
  TAB_PANEL_TRANSITION,
} from "@/components/MotionPrimitives";

const SPECIALTY_OPTIONS = [
  "All Specialties",
  "General Physician",
  "Cardiologist",
  "Dermatologist",
  "Pediatrician",
  "Neurologist",
  "Gynecologist",
  "Orthopedic",
  "ENT Specialist",
  "Psychiatrist",
  "Oncologist",
];

const PAGE_SIZE = 12;

function SearchParamsSync({
  onParams,
}: {
  onParams: (params: {
    specialty?: string;
    search?: string;
    type?: string;
    available?: string;
    slot?: string;
  }) => void;
}) {
  const searchParams = useSearchParams();
  useEffect(() => {
    onParams({
      specialty: searchParams.get("specialty") || undefined,
      search: searchParams.get("search") || undefined,
      type: searchParams.get("type") || undefined,
      available: searchParams.get("available") || undefined,
      slot: searchParams.get("slot") || undefined,
    });
  }, [searchParams, onParams]);
  return null;
}

export default function DoctorsPage() {
  const prefersReducedMotion = useReducedMotion();
  const [doctors, setDoctors] = useState<DoctorProfile[]>(FALLBACK_DOCTORS);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All Specialties");
  const [consultType, setConsultType] = useState<"all" | "video" | "in-person">("all");
  const [availableTodayOnly, setAvailableTodayOnly] = useState(false);
  const [sortBy, setSortBy] = useState("rating-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [presetSlot, setPresetSlot] = useState<string | undefined>(undefined);

  const handleParamsSync = useCallback(
    (params: {
      specialty?: string;
      search?: string;
      type?: string;
      available?: string;
      slot?: string;
    }) => {
      if (params.specialty) setSpecialty(params.specialty);
      if (params.search) setSearch(params.search);
      if (params.type === "video" || params.type === "in-person") {
        setConsultType(params.type);
      }
      if (params.available === "today") setAvailableTodayOnly(true);
      if (params.slot) setPresetSlot(params.slot);
    },
    []
  );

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
          setDoctors(normalized);
        }
      } catch {
        // Fallback profiles already populated
      }
    };
    fetchDoctors();
  }, []);

  const filteredDoctors = useMemo(() => {
    return doctors
      .filter((doc) => {
        if (specialty !== "All Specialties" && !matchesSpecialty(doc.specialty, specialty)) {
          return false;
        }
        if (availableTodayOnly && !doc.isAvailableToday && !doc.available) {
          return false;
        }
        if (consultType === "video") {
          const types = doc.consultationTypes || ["HD Video Consultation", "In-Clinic Visit"];
          if (!types.some((t) => t.toLowerCase().includes("video"))) return false;
        } else if (consultType === "in-person") {
          const types = doc.consultationTypes || ["In-Clinic Visit"];
          if (!types.some((t) => t.toLowerCase().includes("clinic"))) return false;
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const haystack = `${doc.name} ${doc.specialty} ${doc.degree} ${doc.hospitalName}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating-desc") return b.rating - a.rating;
        if (sortBy === "experience-desc") return b.experienceYears - a.experienceYears;
        if (sortBy === "fee-asc") return a.consultationFee - b.consultationFee;
        if (sortBy === "fee-desc") return b.consultationFee - a.consultationFee;
        return 0;
      });
  }, [doctors, specialty, availableTodayOnly, consultType, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDoctors = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredDoctors.slice(start, start + PAGE_SIZE);
  }, [filteredDoctors, safePage]);

  const filterKey = `${specialty}|${consultType}|${availableTodayOnly}|${search}|${sortBy}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (lastFilterKey !== filterKey) {
    setLastFilterKey(filterKey);
    setCurrentPage(1);
  }

  const hasActiveFilters =
    specialty !== "All Specialties" ||
    consultType !== "all" ||
    availableTodayOnly ||
    search.trim().length > 0;

  const handleResetFilters = () => {
    setSpecialty("All Specialties");
    setConsultType("all");
    setAvailableTodayOnly(false);
    setSearch("");
    setSortBy("rating-desc");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] pb-20">
      <Suspense fallback={null}>
        <SearchParamsSync onParams={handleParamsSync} />
      </Suspense>

      {/* Header */}
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] py-10 md:py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
                Physician Network
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[var(--ink-primary)]">
                Board-Certified Specialist Directory
              </h1>
              <p className="text-sm text-[var(--ink-secondary)] mt-1.5">
                Showing{" "}
                <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                  {filteredDoctors.length}
                </span>{" "}
                NY-licensed physicians available for in-clinic and telehealth visits.
              </p>
            </div>

            <div className="w-full md:w-80">
              <label
                htmlFor="search-clinician"
                className="block text-xs font-semibold text-[var(--ink-primary)] mb-1.5"
              >
                Search Specialists
              </label>
              <div className="relative flex items-center">
                <Search
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="search-clinician"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Name, specialty, or clinic..."
                  className="input pl-9 pr-11"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-0 w-11 h-11 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] py-3.5 sticky top-16 z-30">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                aria-label="Filter by specialty"
                className="min-h-[44px] px-3 text-xs font-semibold bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] cursor-pointer"
              >
                {SPECIALTY_OPTIONS.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>

              <div
                role="group"
                aria-label="Consultation format"
                className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
              >
                {(
                  [
                    { id: "all", label: "All Formats" },
                    { id: "video", label: "Telehealth", icon: Video },
                    { id: "in-person", label: "In-Clinic", icon: MapPin },
                  ] as const
                ).map((item) => {
                  const active = consultType === item.id;
                  const Icon = "icon" in item ? item.icon : null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setConsultType(item.id)}
                      className={`relative min-h-[40px] inline-flex items-center gap-1.5 px-3 text-xs font-semibold rounded transition-colors duration-200 cursor-pointer ${
                        active
                          ? "text-[var(--accent-foreground)]"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="consult-format-pill"
                          transition={
                            prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                          }
                          className="absolute inset-0 rounded bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                      {Icon && <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                aria-pressed={availableTodayOnly}
                onClick={() => setAvailableTodayOnly((prev) => !prev)}
                className={`min-h-[44px] inline-flex items-center gap-2 px-3 text-xs font-semibold rounded-md border transition-colors duration-200 cursor-pointer ${
                  availableTodayOnly
                    ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]"
                    : "bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                    availableTodayOnly ? "bg-[var(--accent)]" : "bg-[var(--ink-muted)]"
                  }`}
                />
                <span>Available Today</span>
              </motion.button>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-doctors" className="text-xs font-medium text-[var(--ink-muted)]">
                Sort:
              </label>
              <select
                id="sort-doctors"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-[44px] px-3 text-xs font-semibold bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] cursor-pointer"
              >
                <option value="rating-desc">Highest Rated</option>
                <option value="experience-desc">Most Experienced</option>
                <option value="fee-asc">Fee: Low to High</option>
                <option value="fee-desc">Fee: High to Low</option>
              </select>

              {hasActiveFilters && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleResetFilters}
                  className="group min-h-[44px] inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] rounded-md bg-[var(--bg-surface)] transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className="w-3.5 h-3.5 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90"
                    aria-hidden="true"
                  />
                  <span>Reset</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      <section className="container pt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${consultType}-${specialty}-${availableTodayOnly}-${sortBy}-${safePage}-${search.trim()}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION}
          >
            {filteredDoctors.length === 0 ? (
              <RevealSection className="card p-10 text-center max-w-lg mx-auto my-10">
                <div className="w-12 h-12 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--ink-muted)] mx-auto mb-4">
                  <Stethoscope className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-xl font-medium text-[var(--ink-primary)] mb-1.5">
                  No specialists match your filters
                </h2>
                <p className="text-sm text-[var(--ink-secondary)] mb-6">
                  Try clearing one or more filters to see available board-certified physicians.
                </p>
                <button type="button" onClick={handleResetFilters} className="btn-primary min-h-[44px]">
                  Clear All Filters
                </button>
              </RevealSection>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {paginatedDoctors.map((doctor, idx) => (
                    <RevealStagger key={doctor.id || doctor._id} index={idx % 6} className="h-full">
                      <DoctorCard doctor={doctor} preSelectSlot={presetSlot} />
                    </RevealStagger>
                  ))}
                </div>

                {totalPages > 1 && (
                  <RevealSection className="mt-8 pt-6 border-t border-[var(--border-hairline)]">
                    <nav
                      aria-label="Specialist directory pagination"
                      className="flex flex-col sm:flex-row items-center justify-between gap-4"
                    >
                      <p className="text-xs text-[var(--ink-secondary)] font-mono tabular-nums">
                        Showing {(safePage - 1) * PAGE_SIZE + 1}–
                        {Math.min(safePage * PAGE_SIZE, filteredDoctors.length)} of{" "}
                        {filteredDoctors.length} specialists (Page {safePage} of {totalPages})
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => {
                            setCurrentPage((p) => Math.max(1, p - 1));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="btn-secondary text-xs px-3.5 min-h-[44px]"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => {
                            setCurrentPage((p) => Math.min(totalPages, p + 1));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="btn-secondary text-xs px-3.5 min-h-[44px]"
                        >
                          Next
                        </button>
                      </div>
                    </nav>
                  </RevealSection>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
