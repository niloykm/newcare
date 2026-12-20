"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  User,
  LogOut,
  Calendar,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import toast from "react-hot-toast";

interface UserProfile {
  name?: string;
  email?: string;
  image?: string;
}

const NAV_LINKS = [
  { href: "/#services", label: "Services", match: "/#services" },
  { href: "/doctors", label: "Specialists", match: "/doctors" },
  { href: "/dashboard", label: "Portals", match: "/dashboard" },
  { href: "/about", label: "About", match: "/about" },
  { href: "/contact", label: "Contact", match: "/contact" },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setDropOpen(false);
  }

  useEffect(() => {
    const checkUser = () => {
      const stored = localStorage.getItem("userData");
      if (stored) {
        try {
          setUser(JSON.parse(stored) as UserProfile);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };
    checkUser();
    window.addEventListener("authChange", checkUser);
    return () => {
      window.removeEventListener("authChange", checkUser);
    };
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    window.dispatchEvent(new Event("authChange"));
    setDropOpen(false);
    setMobileOpen(false);
    toast.success("Signed out");
    router.push("/");
  };

  const isLinkActive = (match: string) => {
    if (match.startsWith("/#")) return false;
    return pathname === match || pathname.startsWith(`${match}/`);
  };

  const handleHomeAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: "estimator" | "services"
  ) => {
    e.preventDefault();
    const wasDrawerOpen = mobileOpen;
    setMobileOpen(false);
    setDropOpen(false);

    if (pathname === "/") {
      window.history.replaceState(null, "", `/#${sectionId}`);
      const scrollTarget = () => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        if (sectionId === "estimator") {
          window.dispatchEvent(new CustomEvent("newcare:focus-estimator"));
        }
      };
      if (wasDrawerOpen) {
        window.setTimeout(scrollTarget, 80);
      } else {
        scrollTarget();
      }
      return;
    }

    router.push(`/#${sectionId}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full h-[72px] bg-[var(--color-paper)] border-b-2 border-[var(--color-rule-ink)]">
      <nav aria-label="Primary navigation" className="container h-full">
        <div className="flex items-center justify-between h-full gap-4">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] shrink-0 font-display text-[1.75rem] leading-none text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors whitespace-nowrap"
          >
            NewCare
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.match);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={
                    link.href === "/#services"
                      ? (e) => handleHomeAnchorClick(e, "services")
                      : undefined
                  }
                  className={`inline-flex items-center min-h-[44px] text-[15px] font-medium whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? "text-[var(--color-ink)] border-[var(--color-accent-link)]"
                      : "text-[var(--color-ink-2)] border-transparent hover:text-[var(--color-accent-link)] hover:border-[var(--color-accent-link)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] bg-[var(--color-paper)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)] transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {user ? (
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setDropOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={dropOpen}
                  className="min-h-[44px] inline-flex items-center gap-2 px-3 border border-[var(--color-field-edge)] bg-[var(--color-paper)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-accent-link)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-6 h-6 bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center text-xs font-medium">
                    {user.name?.trim().charAt(0).toUpperCase() || (
                      <User className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="max-w-[90px] truncate hidden sm:inline">
                    {user.name?.trim() ? user.name.trim().split(" ")[0] : "Account"}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--color-muted)] transition-transform duration-200 ${
                      dropOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[var(--color-paper)] border border-[var(--color-rule-ink)] z-50 text-sm">
                    <div className="px-4 py-3 border-b border-[var(--color-rule)]">
                      <span className="text-xs text-[var(--color-muted)] block">
                        Signed in as
                      </span>
                      <span className="font-medium text-[var(--color-ink)] block truncate">
                        {user.email || user.name}
                      </span>
                    </div>
                    <Link
                      href="/my-appointments"
                      onClick={() => setDropOpen(false)}
                      className="flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--color-ink-2)] hover:text-[var(--color-accent-link)] hover:bg-[var(--color-paper-2)] transition-colors"
                    >
                      <Calendar className="w-4 h-4 text-[var(--color-muted)]" aria-hidden="true" />
                      <span>My appointments</span>
                    </Link>
                    <Link
                      href="/dashboard/patient"
                      onClick={() => setDropOpen(false)}
                      className="flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--color-ink-2)] hover:text-[var(--color-accent-link)] hover:bg-[var(--color-paper-2)] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[var(--color-muted)]" aria-hidden="true" />
                      <span>Patient portal</span>
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setDropOpen(false)}
                      className="flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--color-ink-2)] hover:text-[var(--color-accent-link)] hover:bg-[var(--color-paper-2)] transition-colors"
                    >
                      <User className="w-4 h-4 text-[var(--color-muted)]" aria-hidden="true" />
                      <span>Profile settings</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--color-error)] hover:bg-[var(--color-error-bg)] text-left border-t border-[var(--color-rule)] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center min-h-[44px] px-2 text-[15px] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-accent-link)] transition-colors whitespace-nowrap"
              >
                Sign in
              </Link>
            )}

            <Link
              href="/#estimator"
              onClick={(e) => handleHomeAnchorClick(e, "estimator")}
              className="hidden sm:inline-flex btn-primary min-h-[44px] px-5 text-sm"
            >
              Book care
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-curtain"
              className="lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] bg-[var(--color-paper)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Full-Height Drawer (< 1024px) */}
      {mobileOpen && (
        <div
          id="mobile-nav-curtain"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="lg:hidden fixed inset-x-0 top-[72px] bottom-0 z-40 bg-[var(--color-paper)] border-t-2 border-[var(--color-rule-ink)] overflow-y-auto"
        >
          <div className="container py-8 flex flex-col justify-between min-h-full">
            <ul className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link.match);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={(e) => {
                        if (link.href === "/#services") {
                          handleHomeAnchorClick(e, "services");
                        } else {
                          setMobileOpen(false);
                        }
                      }}
                      className={`min-h-[60px] py-3 flex items-center justify-between font-display text-[2rem] leading-tight transition-colors ${
                        active
                          ? "text-[var(--color-accent-link)]"
                          : "text-[var(--color-ink)] hover:text-[var(--color-accent-link)]"
                      }`}
                    >
                      <span>{link.label}</span>
                      {active && (
                        <span className="font-sans text-sm font-medium text-[var(--color-muted)]">
                          Current page
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="pt-8 pb-4 space-y-4">
              <p className="text-sm text-[var(--color-muted)]">
                Greater New York and Tri-State RN intake
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href="/#estimator"
                  onClick={(e) => handleHomeAnchorClick(e, "estimator")}
                  className="btn-primary w-full min-h-[48px]"
                >
                  Book care
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full min-h-[48px]"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
