"use client";

import Link from "next/link";
import DoctorDashboardView from "@/components/dashboard/DoctorDashboardView";

export default function DoctorDashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] py-10 pb-20">
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-[var(--color-rule-ink)] mb-8 text-sm">
          <Link href="/dashboard" className="loom-link text-[var(--color-ink)]">
            All portals
          </Link>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/dashboard/patient"
              className="text-[var(--color-ink-2)] hover:text-[var(--color-accent-link)] min-h-[44px] inline-flex items-center transition-colors"
            >
              Patient portal
            </Link>
            <Link
              href="/dashboard/admin"
              className="text-[var(--color-ink-2)] hover:text-[var(--color-accent-link)] min-h-[44px] inline-flex items-center transition-colors"
            >
              Clinic administration
            </Link>
          </div>
        </div>

        <h1 className="font-display text-[2.25rem] sm:text-[2.75rem] font-normal leading-[1.04] text-[var(--color-ink)] mb-8">
          Physician clinical desk
        </h1>

        <DoctorDashboardView />
      </div>
    </div>
  );
}
