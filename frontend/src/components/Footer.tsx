"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  const router = useRouter();

  const handleHomeAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: "services" | "estimator"
  ) => {
    e.preventDefault();
    if (pathname === "/") {
      window.history.replaceState(null, "", `/#${sectionId}`);
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (sectionId === "estimator") {
        window.dispatchEvent(new CustomEvent("newcare:focus-estimator"));
      }
      return;
    }
    router.push(`/#${sectionId}`);
  };

  return (
    <footer className="bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] text-[var(--ink-secondary)]">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-[var(--border-hairline)]">
          {/* Column 1: Brand & Care Services */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-md"
            >
              <span className="w-7 h-7 rounded-md bg-[var(--accent)] text-[var(--accent-foreground)] flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                NewCare
              </span>
            </Link>
            <p className="text-sm leading-[1.6] text-[var(--ink-secondary)] max-w-xs">
              RN-supervised in-home nursing, caregiving, and board-certified physician
              consultations across Greater New York and the Tri-State area.
            </p>
            <ul className="space-y-1 text-sm pt-1">
              <li>
                <Link
                  href="/#services"
                  onClick={(e) => handleHomeAnchor(e, "services")}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Care Services &amp; Transparent Rates
                </Link>
              </li>
              <li>
                <Link
                  href="/#estimator"
                  onClick={(e) => handleHomeAnchor(e, "estimator")}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Interactive Care Estimator
                </Link>
              </li>
              <li>
                <Link
                  href="/doctors"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Board-Certified Specialist Directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Clinical Portals */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-primary)] mb-3">
              Clinical Portals
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Operations Console
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/patient"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Patient &amp; Family Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/doctor"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Physician Clinical Desk
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/admin"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Clinic Administration
                </Link>
              </li>
              <li>
                <Link
                  href="/my-appointments"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  My Appointments
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Practice & Intake */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-primary)] mb-3">
              Practice &amp; Intake
            </h3>
            <ul className="space-y-1 text-sm mb-4">
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  About &amp; Clinical Governance
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Contact Care Coordination Desk
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[var(--accent)] transition-colors"
                >
                  Patient Account Sign In
                </Link>
              </li>
            </ul>

            <div className="space-y-2 text-xs text-[var(--ink-muted)] pt-4 border-t border-[var(--border-hairline)]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>intake@newcare.health</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <span>Midtown East, Manhattan, New York, NY</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p className="tracking-[0.05em]">
            © {new Date().getFullYear()} NewCare Health Services. NYS LHCSA-aligned
            home care &amp; HIPAA-compliant clinical charting.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/about"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[var(--ink-primary)] transition-colors"
            >
              Vetting Standards
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[var(--ink-primary)] transition-colors"
            >
              Intake &amp; Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
