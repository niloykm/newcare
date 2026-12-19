"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { User, Stethoscope, ShieldCheck } from "lucide-react";
import { useStore, RoleType } from "@/store/useStore";
import PatientDashboardView from "@/components/dashboard/PatientDashboardView";
import DoctorDashboardView from "@/components/dashboard/DoctorDashboardView";
import AdminDashboardView from "@/components/dashboard/AdminDashboardView";
import {
  SHARED_PILL_SPRING,
  TAB_PANEL_TRANSITION,
} from "@/components/MotionPrimitives";

function TabParamSync({ onTab }: { onTab: (tab: RoleType) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tabParam = searchParams.get("tab") as RoleType | null;
    if (tabParam === "patient" || tabParam === "doctor" || tabParam === "admin") {
      onTab(tabParam);
    }
  }, [searchParams, onTab]);
  return null;
}

export default function DashboardPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { setCurrentRole } = useStore();
  const [activeTab, setActiveTab] = useState<RoleType>("patient");

  const handleTabSync = useCallback(
    (tab: RoleType) => {
      setActiveTab(tab);
      setCurrentRole(tab);
    },
    [setCurrentRole]
  );

  const handleTabSwitch = (tab: RoleType) => {
    setActiveTab(tab);
    setCurrentRole(tab);
    router.replace(`/dashboard?tab=${tab}`);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] py-8 pb-20">
      <Suspense fallback={null}>
        <TabParamSync onTab={handleTabSync} />
      </Suspense>

      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-5 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
              Clinical Operations
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[var(--ink-primary)]">
              NewCare Portals
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              Switch between Patient Portal, Physician Desk, and Clinic Administration views.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Portal views"
            className="inline-flex flex-wrap rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 self-start md:self-auto"
          >
            {[
              { id: "patient" as RoleType, label: "Patient Portal", icon: User },
              { id: "doctor" as RoleType, label: "Physician Desk", icon: Stethoscope },
              { id: "admin" as RoleType, label: "Clinic Admin", icon: ShieldCheck },
            ].map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => handleTabSwitch(id)}
                  className={`relative min-h-[44px] inline-flex items-center gap-2 px-3.5 text-xs font-semibold rounded transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "text-[var(--accent-foreground)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portal-tab-pill"
                      transition={
                        prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                      }
                      className="absolute inset-0 rounded bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION}
          >
            {activeTab === "patient" && <PatientDashboardView />}
            {activeTab === "doctor" && <DoctorDashboardView />}
            {activeTab === "admin" && <AdminDashboardView />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
