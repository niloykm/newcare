"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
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
  Activity,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import {
  DURATION,
  EASE_CLINICAL,
  SHARED_PILL_SPRING,
  STAGGER,
} from "@/lib/motion";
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
  const prefersReducedMotion = useReducedMotion();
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

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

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
    <header className="sticky top-0 z-50 w-full h-16 bg-[var(--bg-canvas)] border-b border-[var(--border-hairline)]">
      <nav aria-label="Primary navigation" className="container h-full">
        <div className="flex items-center justify-between h-full gap-4">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-md"
          >
            <span className="w-8 h-8 rounded-md bg-[var(--accent)] text-[var(--accent-foreground)] flex items-center justify-center shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-active:scale-95">
              <Activity className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--ink-primary)] transition-colors duration-200 group-hover:text-[var(--accent)]">
              NewCare
            </span>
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
                  className={`relative py-1 text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? "text-[var(--accent)] font-semibold"
                      : "nav-underline text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={SHARED_PILL_SPRING}
                      className="absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              onClick={toggleTheme}
              whileTap={{ scale: 0.97 }}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, rotate: -35, scale: 0.85 }
                  }
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotate: 35, scale: 0.85 }
                  }
                  transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                  className="inline-flex items-center justify-center"
                >
                  {theme === "dark" ? (
                    <Sun className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {user ? (
              <div ref={dropdownRef} className="relative">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setDropOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={dropOpen}
                  className="min-h-[44px] flex items-center gap-2 px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <span className="w-6 h-6 rounded bg-[var(--accent)] text-[var(--accent-foreground)] flex items-center justify-center text-xs font-semibold">
                    {user.name?.trim().charAt(0).toUpperCase() || (
                      <User className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="max-w-[90px] truncate hidden sm:inline">
                    {user.name?.trim() ? user.name.trim().split(" ")[0] : "Account"}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--ink-muted)] transition-transform duration-200 ${
                      dropOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </motion.button>

                <AnimatePresence>
                  {dropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                      className="absolute right-0 mt-2 w-56 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg shadow-[var(--shadow-md)] py-1.5 z-50 text-sm origin-top-right"
                    >
                      <div className="px-3.5 py-2 border-b border-[var(--border-hairline)]">
                        <span className="text-xs text-[var(--ink-muted)] block">
                          Signed in as
                        </span>
                        <span className="font-semibold text-[var(--ink-primary)] block truncate">
                          {user.email || user.name}
                        </span>
                      </div>
                      <Link
                        href="/my-appointments"
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150"
                      >
                        <Calendar className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
                        <span>My Appointments</span>
                      </Link>
                      <Link
                        href="/dashboard/patient"
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150"
                      >
                        <LayoutDashboard
                          className="w-4 h-4 text-[var(--ink-muted)]"
                          aria-hidden="true"
                        />
                        <span>Patient Portal</span>
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150"
                      >
                        <User className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
                        <span>Profile Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-[var(--danger)] hover:bg-[var(--danger-bg)] text-left border-t border-[var(--border-hairline)] mt-1 transition-colors duration-150 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center min-h-[44px] px-3 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors duration-200 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Sign In
              </Link>
            )}

            <motion.div whileTap={{ scale: 0.97 }} className="hidden sm:inline-flex">
              <Link
                href="/#estimator"
                onClick={(e) => handleHomeAnchorClick(e, "estimator")}
                className="btn-primary min-h-[44px] px-4 py-2 text-sm"
              >
                Book Care
              </Link>
            </motion.div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-curtain"
              className="lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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

      {/* Integrated 2px Scroll-Progress Hairline */}
      <motion.div
        aria-hidden="true"
        data-testid="scroll-progress-bar"
        style={{ scaleX }}
        className="absolute bottom-[-1px] inset-x-0 h-[2px] origin-left bg-[var(--accent)] pointer-events-none"
      />

      {/* Mobile Full-Height Curtain Drawer (< 1024px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-curtain"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.98 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.98 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: DURATION.curtain, ease: EASE_CLINICAL }
            }
            className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] overflow-y-auto"
          >
            <div className="container py-6 flex flex-col justify-between min-h-full">
              <ul className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
                {NAV_LINKS.map((link, idx) => {
                  const active = isLinkActive(link.match);
                  return (
                    <li key={link.href} className="overflow-hidden">
                      <motion.div
                        initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : {
                                duration: 0.34,
                                delay: 0.06 + idx * STAGGER.base,
                                ease: EASE_CLINICAL,
                              }
                        }
                        whileTap={{ scale: 0.97 }}
                      >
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
                          className={`min-h-[56px] py-3.5 px-1 flex items-center justify-between font-display text-2xl tracking-[-0.02em] transition-colors ${
                            active
                              ? "text-[var(--accent)]"
                              : "text-[var(--ink-primary)] hover:text-[var(--accent)]"
                          }`}
                        >
                          <span>{link.label}</span>
                          {active && (
                            <span
                              className="w-2 h-2 rounded-full bg-[var(--accent)]"
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-8 pb-4 space-y-3">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  Greater New York &amp; Tri-State · Same-day RN intake
                </p>
                <div className="flex flex-col gap-2.5">
                  <motion.div whileTap={{ scale: 0.97 }}>
                    <Link
                      href="/#estimator"
                      onClick={(e) => handleHomeAnchorClick(e, "estimator")}
                      className="btn-primary w-full min-h-[48px] text-sm"
                    >
                      Book Care
                    </Link>
                  </motion.div>
                  {!user && (
                    <motion.div whileTap={{ scale: 0.97 }}>
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className="btn-secondary w-full min-h-[48px] text-sm"
                      >
                        Sign In
                      </Link>
                    </motion.div>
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
