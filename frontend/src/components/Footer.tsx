"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NewCareLogo } from "./NewCareLogo";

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
    <footer className="bg-[var(--nc-surface)] border-t border-[var(--nc-border)] text-[var(--nc-ink-secondary)]">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12">
          {/* Column 1: Brand & Overview */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] rounded-[8px] px-1 -ml-1 hover:opacity-90 transition-opacity"
            >
              <NewCareLogo size="lg" />
            </Link>
            <p className="text-[14.5px] leading-[1.6] text-[var(--nc-ink-secondary)] max-w-[36ch]">
              RN-supervised in-home nursing, W-2 caregiving, and board-certified
              physician consultations across Greater New York and the Tri-State
              area.
            </p>
            <p className="text-xs text-[var(--nc-ink-muted)] leading-relaxed max-w-[36ch]">
              NYS LHCSA-aligned home care standards with HIPAA-compliant
              electronic shift charting.
            </p>
          </div>

          {/* Column 2: Care Services */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[var(--nc-ink)] mb-4">
              Care services
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/#services"
                  onClick={(e) => handleHomeAnchor(e, "services")}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Care tiers &amp; rates
                </Link>
              </li>
              <li>
                <Link
                  href="/#estimator"
                  onClick={(e) => handleHomeAnchor(e, "estimator")}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Weekly care estimator
                </Link>
              </li>
              <li>
                <Link
                  href="/doctors"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Specialist directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Clinical Portals */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[var(--nc-ink)] mb-4">
              Clinical portals
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Operations console
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/patient"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Patient &amp; family portal
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/doctor"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Physician clinical desk
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/admin"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Clinic administration
                </Link>
              </li>
              <li>
                <Link
                  href="/my-appointments"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  My appointments
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Practice & Intake */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[var(--nc-ink)] mb-4">
              Practice &amp; intake
            </h3>
            <ul className="space-y-1 text-sm mb-5">
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  About &amp; clinical governance
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Contact care coordination
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] transition-colors"
                >
                  Patient sign in
                </Link>
              </li>
            </ul>

            <dl className="pt-4 border-t border-[var(--nc-border)] space-y-2 text-sm">
              <div>
                <dt className="text-xs text-[var(--nc-ink-muted)]">
                  Intake email
                </dt>
                <dd className="text-[var(--nc-ink)] font-medium mt-0.5">
                  <a
                    href="mailto:intake@newcare.health"
                    className="hover:text-[var(--nc-accent-link)] transition-colors"
                  >
                    intake@newcare.health
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--nc-ink-muted)]">
                  Coordination office
                </dt>
                <dd className="text-[var(--nc-ink-secondary)] mt-0.5">
                  Midtown East, Manhattan, New York, NY
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--nc-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[var(--nc-ink-muted)]">
          <p>© 2026 NewCare Health Services.</p>
          <div className="flex items-center gap-6 shrink-0">
            <Link
              href="/about"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[var(--nc-accent-link)] transition-colors whitespace-nowrap"
            >
              Vetting standards
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[var(--nc-accent-link)] transition-colors whitespace-nowrap"
            >
              Intake &amp; support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
