"use client";

import Link from "next/link";
import DoctorDashboardView from "@/components/dashboard/DoctorDashboardView";

const NAV_ITEMS = [
  { href: "/dashboard", label: "All portals", active: false },
  { href: "/dashboard/patient", label: "Patient Portal", active: false },
  { href: "/dashboard/doctor", label: "Physician Desk", active: true },
  { href: "/dashboard/admin", label: "Clinic Admin", active: false },
];

export default function DoctorDashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] py-10 pb-20">
      <div className="container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <span className="badge-clinical badge-info mb-3">
              Physician Desk
            </span>
            <h1 className="font-display text-[2.25rem] sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--nc-ink)]">
              Physician clinical desk
            </h1>
          </div>

          <nav
            aria-label="Portal navigation"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] self-start lg:self-auto"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`min-h-[40px] px-3.5 rounded-lg inline-flex items-center text-sm font-medium whitespace-nowrap transition-colors ${
                  item.active
                    ? "bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] shadow-[var(--nc-shadow-sm)]"
                    : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)] hover:bg-[var(--nc-surface-subtle)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <DoctorDashboardView />
      </div>
    </div>
  );
}
