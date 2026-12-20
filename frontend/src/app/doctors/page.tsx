"use client";

import { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, X, Check, RotateCcw } from "lucide-react";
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
  CLINICAL_EASE,
  SHARED_PILL_SPRING,
  TACTILE_TAP,
} from "@/lib/motion";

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

const FORMAT_OPTIONS = [
  { id: "all", label: "All formats" },
  { id: "video", label: "Telehealth" },
  { id: "in-person", label: "In-clinic" },
] as const;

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
  const [consultType, setConsultType] = useState<"all" | "video" | "in-person">(
    "all"
  );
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
              FALLBACK_DOCTORS.find(
                (f) => f.id === raw._id || f.id === raw.id
              ) || FALLBACK_DOCTORS[idx % FALLBACK_DOCTORS.length];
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
        if (
          specialty !== "All Specialties" &&
          !matchesSpecialty(doc.specialty, specialty)
        ) {
          return false;
        }
        if (availableTodayOnly && !doc.isAvailableToday && !doc.available) {
          return false;
        }
        if (consultType === "video") {
          const types = doc.consultationTypes || [
            "HD Video Consultation",
            "In-Clinic Visit",
          ];
          if (!types.some((t) => t.toLowerCase().includes("video"))) {
            return false;
          }
        } else if (consultType === "in-person") {
          const types = doc.consultationTypes || ["In-Clinic Visit"];
          if (!types.some((t) => t.toLowerCase().includes("clinic"))) {
            return false;
          }
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const haystack =
            `${doc.name} ${doc.specialty} ${doc.degree} ${doc.hospitalName}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating-desc") return b.rating - a.rating;
        if (sortBy === "experience-desc")
          return b.experienceYears - a.experienceYears;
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
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] pb-20">
      <Suspense fallback={null}>
        <SearchParamsSync onParams={handleParamsSync} />
      </Suspense>

      {/* Header */}
      <section className="container pt-10 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="badge-clinical badge-info mb-3">
              NY-Licensed Network
            </span>
            <h1 className="font-display text-[2.25rem] sm:text-[2.875rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--nc-ink)]">
              Board-certified specialists
            </h1>
            <p className="text-[15px] sm:text-base text-[var(--nc-ink-secondary)] mt-2.5 max-w-[54ch]">
              Showing{" "}
              <span className="font-mono font-medium text-[var(--nc-ink)] tabular-nums">
                {filteredDoctors.length}
              </span>{" "}
              NY-licensed physicians available for in-clinic and telehealth
              visits.
            </p>
          </div>

          <div className="w-full md:w-80">
            <label
              htmlFor="search-clinician"
              className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
            >
              Search specialists
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[var(--nc-ink-muted)] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="search-clinician"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, specialty, or clinic"
                className="input pl-10 pr-11 rounded-lg"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-0 w-11 h-11 flex items-center justify-center rounded-lg text-[var(--nc-ink-muted)] hover:text-[var(--nc-ink)] cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Modern Elevated Filter Toolbar */}
      <div className="container mb-6">
        <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-3.5 sm:p-4 shadow-[var(--nc-shadow-sm)] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              aria-label="Filter by specialty"
              className="input w-full sm:w-auto min-w-[188px] cursor-pointer text-sm rounded-lg"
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
              className="inline-flex items-center p-1 rounded-xl bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] w-full sm:w-auto"
            >
              {FORMAT_OPTIONS.map((item) => {
                const active = consultType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setConsultType(item.id)}
                    className={`relative flex-1 sm:flex-initial min-h-[38px] px-3.5 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-colors z-10 ${
                      active
                        ? "text-[var(--nc-accent-fg)]"
                        : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="doctors-format-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : SHARED_PILL_SPRING
                        }
                        className="absolute inset-0 rounded-lg bg-[var(--nc-accent)] shadow-[var(--nc-shadow-sm)] -z-10"
                        aria-hidden="true"
                      />
                    )}
                    {item.label}
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
              aria-pressed={availableTodayOnly}
              onClick={() => setAvailableTodayOnly((prev) => !prev)}
              className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-lg text-sm font-medium border cursor-pointer transition-[background-color,border-color,color] whitespace-nowrap ${
                availableTodayOnly
                  ? "bg-[var(--nc-accent-soft)] border-[var(--nc-accent-border)] text-[var(--nc-accent-link)]"
                  : "bg-[var(--nc-surface)] border-[var(--nc-border-strong)] text-[var(--nc-ink-secondary)] hover:border-[var(--nc-accent-border)] hover:text-[var(--nc-ink)]"
              }`}
            >
              {availableTodayOnly && (
                <Check
                  className="w-4 h-4 text-[var(--nc-accent-link)]"
                  aria-hidden="true"
                />
              )}
              <span>Available today</span>
            </motion.button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 flex-1 sm:flex-initial">
              <label
                htmlFor="sort-doctors"
                className="text-sm font-medium text-[var(--nc-ink-muted)] whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="sort-doctors"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input w-full sm:w-auto min-w-[172px] cursor-pointer text-sm rounded-lg"
              >
                <option value="rating-desc">Highest rated</option>
                <option value="experience-desc">Most experienced</option>
                <option value="fee-asc">Fee: low to high</option>
                <option value="fee-desc">Fee: high to low</option>
              </select>
            </div>

            {hasActiveFilters && (
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                onClick={handleResetFilters}
                className="nc-link text-sm cursor-pointer px-2"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Responsive 2-column Elevated Card Grid */}
      <section className="container">
        {filteredDoctors.length === 0 ? (
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-8 sm:p-10 shadow-[var(--nc-shadow-sm)] max-w-lg">
            <h2 className="font-display text-[1.5rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]">
              No specialists match your filters
            </h2>
            <p className="text-[15px] text-[var(--nc-ink-secondary)] mt-2 mb-6">
              Clear one or more filters to view all NY-licensed board-certified
              physicians.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-primary"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${safePage}-${filterKey}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.22,
                  ease: CLINICAL_EASE,
                }}
                className="grid grid-cols-1 xl:grid-cols-2 gap-4"
              >
                {paginatedDoctors.map((doctor, idx) => (
                  <motion.div
                    key={doctor.id || doctor._id}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.28,
                      delay: prefersReducedMotion ? 0 : Math.min(idx * 0.03, 0.2),
                      ease: CLINICAL_EASE,
                    }}
                    className="min-w-0"
                  >
                    <DoctorCard doctor={doctor} preSelectSlot={presetSlot} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {totalPages > 1 && (
              <nav
                aria-label="Specialist directory pagination"
                className="mt-8 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-4 shadow-[var(--nc-shadow-sm)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <p className="text-sm text-[var(--nc-ink-muted)]">
                  Showing{" "}
                  <span className="font-mono tabular-nums font-medium text-[var(--nc-ink)]">
                    {(safePage - 1) * PAGE_SIZE + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-mono tabular-nums font-medium text-[var(--nc-ink)]">
                    {Math.min(safePage * PAGE_SIZE, filteredDoctors.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono tabular-nums font-medium text-[var(--nc-ink)]">
                    {filteredDoctors.length}
                  </span>{" "}
                  specialists (page{" "}
                  <span className="font-mono tabular-nums">{safePage}</span> of{" "}
                  <span className="font-mono tabular-nums">{totalPages}</span>)
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="btn-secondary text-sm px-4"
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
                    className="btn-secondary text-sm px-4"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
