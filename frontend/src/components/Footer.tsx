"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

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
    <footer className="bg-[var(--color-paper)] border-t-2 border-[var(--color-rule-ink)] text-[var(--color-ink-2)]">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--color-rule)]">
          {/* Column 1: Wordmark & Care Services */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] font-display text-[2rem] leading-none text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
            >
              NewCare
            </Link>
            <p className="text-[15px] leading-[1.55] text-[var(--color-ink-2)] max-w-[38ch]">
              RN-supervised in-home nursing, caregiving, and board-certified physician
              consultations across Greater New York and the Tri-State area.
            </p>
            <ul className="space-y-1 text-sm pt-2">
              <li>
                <Link
                  href="/#services"
                  onClick={(e) => handleHomeAnchor(e, "services")}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Care services and rates
                </Link>
              </li>
              <li>
                <Link
                  href="/#estimator"
                  onClick={(e) => handleHomeAnchor(e, "estimator")}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Weekly care estimator
                </Link>
              </li>
              <li>
                <Link
                  href="/doctors"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Specialist directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Clinical portals */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-medium text-[var(--color-muted)] mb-3 pb-2 border-b border-[var(--color-rule)]">
              Clinical portals
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Operations console
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/patient"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Patient and family portal
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/doctor"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Physician clinical desk
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/admin"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Clinic administration
                </Link>
              </li>
              <li>
                <Link
                  href="/my-appointments"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  My appointments
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Practice and intake */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-medium text-[var(--color-muted)] mb-3 pb-2 border-b border-[var(--color-rule)]">
              Practice and intake
            </h3>
            <ul className="space-y-1 text-sm mb-5">
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  About and clinical governance
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Contact care coordination desk
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors"
                >
                  Patient account sign in
                </Link>
              </li>
            </ul>

            <dl className="pt-4 border-t border-[var(--color-rule)] space-y-2 text-sm">
              <div>
                <dt className="text-xs text-[var(--color-muted)]">Intake email</dt>
                <dd className="text-[var(--color-ink)] font-medium">
                  <a
                    href="mailto:intake@newcare.health"
                    className="hover:text-[var(--color-accent-link)] transition-colors"
                  >
                    intake@newcare.health
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-muted)]">Coordination office</dt>
                <dd className="text-[var(--color-ink-2)]">
                  Midtown East, Manhattan, New York, NY
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[var(--color-muted)]">
          <p>
            © {new Date().getFullYear()} NewCare Health Services. NYS LHCSA-aligned
            home care and HIPAA-compliant clinical charting.
          </p>
          <div className="flex items-center gap-6 shrink-0">
            <Link
              href="/about"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[var(--color-accent-link)] transition-colors whitespace-nowrap"
            >
              Vetting standards
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[var(--color-accent-link)] transition-colors whitespace-nowrap"
            >
              Intake and support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
