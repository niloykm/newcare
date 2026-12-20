"use client";

import { use, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import {
  ApiDoctorRecord,
  DoctorProfile,
  FALLBACK_DOCTORS,
  normalizeApiDoctor,
} from "@/data/doctorsData";
import MultiStepBooking from "@/components/MultiStepBooking";
import DoctorCard from "@/components/DoctorCard";
import api from "@/lib/api";

export default function DoctorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const unwrappedParams = use(params);
  const docId = unwrappedParams.id;

  const [doctor, setDoctor] = useState<DoctorProfile>(() => {
    return (
      FALLBACK_DOCTORS.find(
        (d) => d.id === docId || d._id === docId || d.slug === docId
      ) || FALLBACK_DOCTORS[0]
    );
  });

  const [relatedDoctors, setRelatedDoctors] = useState<DoctorProfile[]>(() => {
    const initial =
      FALLBACK_DOCTORS.find(
        (d) => d.id === docId || d._id === docId || d.slug === docId
      ) || FALLBACK_DOCTORS[0];
    return FALLBACK_DOCTORS.filter(
      (d) => d.id !== initial.id && d.specialty === initial.specialty
    ).slice(0, 2);
  });

  const [lastDocId, setLastDocId] = useState(docId);
  if (lastDocId !== docId) {
    setLastDocId(docId);
    const found = FALLBACK_DOCTORS.find(
      (d) => d.id === docId || d._id === docId || d.slug === docId
    );
    if (found) {
      setDoctor(found);
      setRelatedDoctors(
        FALLBACK_DOCTORS.filter(
          (d) => d.id !== found.id && d.specialty === found.specialty
        ).slice(0, 2)
      );
    }
  }

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await api.get<{
          success?: boolean;
          doctors?: ApiDoctorRecord[];
        }>("/api/doctor/list");
        if (res.data?.success && Array.isArray(res.data.doctors)) {
          const normalizedList = res.data.doctors.map((raw, idx) => {
            const match =
              FALLBACK_DOCTORS.find(
                (f) => f.id === raw._id || f.id === raw.id
              ) || FALLBACK_DOCTORS[idx % FALLBACK_DOCTORS.length];
            return normalizeApiDoctor(raw, match);
          });
          const apiDoc = normalizedList.find(
            (d) => d._id === docId || d.id === docId || d.slug === docId
          );
          if (apiDoc) {
            setDoctor(apiDoc);
            const sameSpec = normalizedList
              .filter(
                (d) =>
                  d.id !== apiDoc.id &&
                  d.specialty.toLowerCase() === apiDoc.specialty.toLowerCase()
              )
              .slice(0, 2);
            if (sameSpec.length > 0) {
              setRelatedDoctors(sameSpec);
            }
          }
        }
      } catch {
        // Fallback doctor active
      }
    };
    if (docId) fetchDoc();
  }, [docId]);

  return (
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] py-8 pb-20">
      <div className="container">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mb-6 text-sm text-[var(--nc-ink-muted)]"
        >
          <Link
            href="/doctors"
            className="font-medium text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors inline-flex items-center min-h-[44px] sm:min-h-0"
          >
            Specialists
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{doctor.specialty}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-medium text-[var(--nc-ink)]">
            {doctor.name}
          </span>
        </nav>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-4 h-96 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] animate-pulse" />
              <div className="lg:col-span-8 h-96 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] animate-pulse" />
            </div>
          }
        >
          <MultiStepBooking doctor={doctor} />
        </Suspense>

        {relatedDoctors.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[var(--nc-border)]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-[1.625rem] sm:text-[2rem] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--nc-ink)]">
                  Other {doctor.specialty} specialists
                </h2>
                <p className="text-sm text-[var(--nc-ink-muted)] mt-1">
                  Board-certified physicians in the same specialty.
                </p>
              </div>
              <Link
                href={`/doctors?specialty=${encodeURIComponent(doctor.specialty)}`}
                className="nc-link text-sm"
              >
                <span>View specialty</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {relatedDoctors.map((relDoc) => (
                <DoctorCard key={relDoc.id} doctor={relDoc} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
