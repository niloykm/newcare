"use client";

import Link from "next/link";
import { ArrowLeft, User, ShieldCheck } from "lucide-react";
import DoctorDashboardView from "@/components/dashboard/DoctorDashboardView";

export default function DoctorDashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] py-8 pb-20">
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[var(--border-hairline)] text-xs">
          <Link
            href="/dashboard"
            className="text-[var(--ink-secondary)] hover:text-[var(--accent)] inline-flex items-center min-h-[44px] gap-1.5 font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Portals</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link href="/dashboard/patient" className="btn-secondary min-h-[44px] text-xs px-3 py-1.5">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Patient Portal</span>
            </Link>
            <Link href="/dashboard/admin" className="btn-secondary min-h-[44px] text-xs px-3 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clinic Admin</span>
            </Link>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            Clinical Operations
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[var(--ink-primary)] mt-1">
            Physician Clinical Desk
          </h1>
        </div>

        <DoctorDashboardView />
      </div>
    </div>
  );
}
