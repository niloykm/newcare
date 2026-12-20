"use client";

import { use, useEffect, useState, Suspense } from "react";
import Link from "next/link";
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
        const res = await api.get<{ success?: boolean; doctors?: ApiDoctorRecord[] }>(
          "/api/doctor/list"
        );
        if (res.data?.success && Array.isArray(res.data.doctors)) {
          const normalizedList = res.data.doctors.map((raw, idx) => {
            const match =
              FALLBACK_DOCTORS.find((f) => f.id === raw._id || f.id === raw.id) ||
              FALLBACK_DOCTORS[idx % FALLBACK_DOCTORS.length];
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
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] py-8 pb-20">
      <div className="container">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-6 text-sm text-[var(--color-muted)]"
        >
          <Link
            href="/doctors"
            className="text-[var(--color-ink)] border-b border-current hover:text-[var(--color-accent-link)] hover:border-[var(--color-accent-link)] transition-colors inline-flex items-center min-h-[44px] sm:min-h-0"
          >
            Specialists
          </Link>
          <span aria-hidden="true">/</span>
          <span>{doctor.specialty}</span>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[var(--color-ink)]">
            {doctor.name}
          </span>
        </nav>

        <Suspense
          fallback={
            <div className="border-t-2 border-[var(--color-rule-ink)] pt-8 text-sm text-[var(--color-muted)]">
              Loading schedule...
            </div>
          }
        >
          <MultiStepBooking doctor={doctor} />
        </Suspense>

        {relatedDoctors.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[var(--color-rule)]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-[1.875rem] sm:text-[2.25rem] font-normal leading-[1.06] text-[var(--color-ink)]">
                  Other {doctor.specialty} specialists
                </h2>
                <p className="text-sm text-[var(--color-muted)] mt-1">
                  Board-certified physicians in the same specialty.
                </p>
              </div>
              <Link
                href={`/doctors?specialty=${encodeURIComponent(doctor.specialty)}`}
                className="loom-link text-sm text-[var(--color-ink)]"
              >
                View specialty
              </Link>
            </div>

            <div className="border-t-2 border-[var(--color-rule-ink)]">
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
