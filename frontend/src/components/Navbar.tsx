"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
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
import { NewCareLogo } from "./NewCareLogo";
import { CLINICAL_EASE, SHARED_PILL_SPRING, TACTILE_TAP } from "@/lib/motion";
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
  const [activeHash, setActiveHash] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setDropOpen(false);
    setActiveHash("");
  }

  useEffect(() => {
    const syncHash = () => {
      setActiveHash(window.location.hash.replace(/^#/, ""));
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
    };
  }, [pathname]);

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
    if (match === "/#services") {
      return pathname === "/" && activeHash === "services";
    }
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
      setActiveHash(sectionId);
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
    <header className="sticky top-0 z-50 w-full h-[72px] bg-[var(--nc-glass)] backdrop-blur-md border-b border-[var(--nc-border)]">
      <nav aria-label="Primary navigation" className="container h-full">
        <div className="flex items-center justify-between h-full gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => setActiveHash("")}
            className="inline-flex items-center min-h-[44px] shrink-0 rounded-[8px] px-1 -ml-1 hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <NewCareLogo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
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
                  className={`relative inline-flex items-center px-3.5 min-h-[40px] rounded-[8px] text-[14.5px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "text-[var(--nc-accent-link)]"
                      : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)] hover:bg-[var(--nc-surface-subtle)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={SHARED_PILL_SPRING}
                      className="absolute inset-0 rounded-[8px] bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] -z-10"
                      aria-hidden="true"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileTap={TACTILE_TAP}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--nc-border)] bg-[var(--nc-surface)] shadow-[var(--nc-shadow-sm)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:text-[var(--nc-accent-link)] hover:bg-[var(--nc-accent-soft)] transition-colors cursor-pointer overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === "dark" ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -45, opacity: 0, scale: 0.8 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 45, opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.16, ease: CLINICAL_EASE }}
                    className="inline-flex"
                  >
                    <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 45, opacity: 0, scale: 0.8 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -45, opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.16, ease: CLINICAL_EASE }}
                    className="inline-flex"
                  >
                    <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {user ? (
              <div ref={dropdownRef} className="relative">
                <motion.button
                  type="button"
                  whileTap={TACTILE_TAP}
                  onClick={() => setDropOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={dropOpen}
                  className="min-h-[44px] inline-flex items-center gap-2 px-2.5 rounded-[10px] border border-[var(--nc-border)] bg-[var(--nc-surface)] shadow-[var(--nc-shadow-sm)] text-sm font-medium text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-7 h-7 rounded-full bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] flex items-center justify-center text-xs font-semibold">
                    {user.name?.trim().charAt(0).toUpperCase() || (
                      <User className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="max-w-[96px] truncate hidden sm:inline">
                    {user.name?.trim() ? user.name.trim().split(" ")[0] : "Account"}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--nc-ink-muted)] transition-transform duration-200 ${
                      dropOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </motion.button>

                <AnimatePresence>
                  {dropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: CLINICAL_EASE }}
                      className="absolute right-0 mt-2 w-60 rounded-xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-lg)] z-50 text-sm overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-[var(--nc-border)] bg-[var(--nc-surface-subtle)]/60">
                        <span className="text-xs text-[var(--nc-ink-muted)] block">
                          Signed in as
                        </span>
                        <span className="font-medium text-[var(--nc-ink)] block truncate mt-0.5">
                          {user.email || user.name}
                        </span>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/my-appointments"
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] hover:bg-[var(--nc-accent-soft)] transition-colors"
                        >
                          <Calendar className="w-4 h-4 text-[var(--nc-ink-muted)]" aria-hidden="true" />
                          <span>My appointments</span>
                        </Link>
                        <Link
                          href="/dashboard/patient"
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] hover:bg-[var(--nc-accent-soft)] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[var(--nc-ink-muted)]" aria-hidden="true" />
                          <span>Patient portal</span>
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--nc-ink-secondary)] hover:text-[var(--nc-accent-link)] hover:bg-[var(--nc-accent-soft)] transition-colors"
                        >
                          <User className="w-4 h-4 text-[var(--nc-ink-muted)]" aria-hidden="true" />
                          <span>Profile settings</span>
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 min-h-[44px] px-4 py-2 text-[var(--nc-error)] hover:bg-[var(--nc-error-bg)] text-left border-t border-[var(--nc-border)] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>Sign out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center min-h-[44px] px-3 rounded-[8px] text-[14.5px] font-medium text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)] hover:bg-[var(--nc-surface-subtle)] transition-colors whitespace-nowrap"
              >
                Sign in
              </Link>
            )}

            <motion.div whileTap={TACTILE_TAP} className="hidden sm:block">
              <Link
                href="/#estimator"
                onClick={(e) => handleHomeAnchorClick(e, "estimator")}
                className="btn-primary min-h-[44px] px-[18px] text-sm"
              >
                Book care
              </Link>
            </motion.div>

            <motion.button
              type="button"
              whileTap={TACTILE_TAP}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-curtain"
              className="lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--nc-border)] bg-[var(--nc-surface)] shadow-[var(--nc-shadow-sm)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Mobile Full-Height Drawer (< 1024px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-curtain"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
            className="lg:hidden fixed inset-x-0 top-[72px] bottom-0 z-40 bg-[var(--nc-canvas)] border-t border-[var(--nc-border)] overflow-y-auto"
          >
            <div className="container py-6 flex flex-col justify-between min-h-full">
              <ul className="space-y-2">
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
                        className={`min-h-[56px] px-4 rounded-xl flex items-center justify-between text-lg font-semibold tracking-[-0.02em] border transition-colors ${
                          active
                            ? "bg-[var(--nc-accent-soft)] border-[var(--nc-accent-border)] text-[var(--nc-accent-link)]"
                            : "bg-[var(--nc-surface)] border-[var(--nc-border)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)]"
                        }`}
                      >
                        <span>{link.label}</span>
                        {active && (
                          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--nc-accent)] text-[var(--nc-accent-fg)]">
                            Active
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-8 pb-4 space-y-4">
                <p className="text-sm text-[var(--nc-ink-muted)]">
                  Greater New York &amp; Tri-State RN coordination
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
