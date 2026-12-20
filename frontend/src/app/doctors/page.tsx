"use client";

import { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X, Check } from "lucide-react";
import api from "@/lib/api";
import {
  ApiDoctorRecord,
  DoctorProfile,
  FALLBACK_DOCTORS,
  matchesSpecialty,
  normalizeApiDoctor,
} from "@/data/doctorsData";
import DoctorCard from "@/components/DoctorCard";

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
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] pb-20">
      <Suspense fallback={null}>
        <SearchParamsSync onParams={handleParamsSync} />
      </Suspense>

      {/* Catalogue Masthead */}
      <section className="container pt-10 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-[2.25rem] sm:text-[3rem] font-normal leading-[1.04] text-[var(--color-ink)]">
              Board-certified specialists
            </h1>
            <p className="text-base text-[var(--color-muted)] mt-2 max-w-[52ch]">
              Showing{" "}
              <span className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
                {filteredDoctors.length}
              </span>{" "}
              NY-licensed physicians for in-clinic and telehealth visits.
            </p>
          </div>

          <div className="w-full md:w-80">
            <label
              htmlFor="search-clinician"
              className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
            >
              Search specialists
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[var(--color-muted)] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="search-clinician"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, specialty, or clinic"
                className="input pl-9 pr-12"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-0 w-12 h-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Horizontal Ruled Filter Row */}
      <div className="container">
        <div className="border-t-2 border-[var(--color-rule-ink)] border-b border-[var(--color-rule)] py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              aria-label="Filter by specialty"
              className="input w-auto min-w-[180px] cursor-pointer text-sm"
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
              className="inline-grid grid-cols-3 border border-[var(--color-field-edge)] divide-x divide-[var(--color-field-edge)]"
            >
              {(
                [
                  { id: "all", label: "All formats" },
                  { id: "video", label: "Telehealth" },
                  { id: "in-person", label: "In-clinic" },
                ] as const
              ).map((item) => {
                const active = consultType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setConsultType(item.id)}
                    className={`min-h-[48px] px-3 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={availableTodayOnly}
              onClick={() => setAvailableTodayOnly((prev) => !prev)}
              className={`min-h-[48px] inline-flex items-center gap-2 px-3.5 text-sm font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                availableTodayOnly
                  ? "bg-[var(--color-paper-3)] border-[var(--color-rule-ink)] text-[var(--color-ink)]"
                  : "bg-[var(--color-paper)] border-[var(--color-field-edge)] text-[var(--color-ink-2)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
              }`}
            >
              {availableTodayOnly && (
                <Check className="w-4 h-4 text-[var(--color-accent-link)]" aria-hidden="true" />
              )}
              <span>Available today</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-doctors"
                className="text-sm font-medium text-[var(--color-muted)] whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="sort-doctors"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input w-auto min-w-[164px] cursor-pointer text-sm"
              >
                <option value="rating-desc">Highest rated</option>
                <option value="experience-desc">Most experienced</option>
                <option value="fee-asc">Fee: low to high</option>
                <option value="fee-desc">Fee: high to low</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="loom-link text-sm text-[var(--color-ink)] cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Ruled Clinical Dossier List */}
      <section className="container">
        {filteredDoctors.length === 0 ? (
          <div className="py-16 border-b border-[var(--color-rule)] max-w-lg">
            <h2 className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]">
              No specialists match your filters
            </h2>
            <p className="text-base text-[var(--color-ink-2)] mt-2 mb-6">
              Clear one or more filters to view all NY-licensed board-certified physicians.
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
            <div>
              {paginatedDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id || doctor._id}
                  doctor={doctor}
                  preSelectSlot={presetSlot}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Specialist directory pagination"
                className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <p className="text-sm text-[var(--color-muted)]">
                  Showing{" "}
                  <span className="font-mono tabular-nums text-[var(--color-ink)]">
                    {(safePage - 1) * PAGE_SIZE + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-mono tabular-nums text-[var(--color-ink)]">
                    {Math.min(safePage * PAGE_SIZE, filteredDoctors.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono tabular-nums text-[var(--color-ink)]">
                    {filteredDoctors.length}
                  </span>{" "}
                  specialists (page{" "}
                  <span className="font-mono tabular-nums">{safePage}</span> of{" "}
                  <span className="font-mono tabular-nums">{totalPages}</span>)
                </p>
                <div className="flex items-center gap-3">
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
