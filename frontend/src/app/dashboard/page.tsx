"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore, RoleType } from "@/store/useStore";
import PatientDashboardView from "@/components/dashboard/PatientDashboardView";
import DoctorDashboardView from "@/components/dashboard/DoctorDashboardView";
import AdminDashboardView from "@/components/dashboard/AdminDashboardView";
import { SHARED_PILL_SPRING, TAB_PANEL_TRANSITION } from "@/lib/motion";

function TabParamSync({ onTab }: { onTab: (tab: RoleType) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tabParam = searchParams.get("tab") as RoleType | null;
    if (
      tabParam === "patient" ||
      tabParam === "doctor" ||
      tabParam === "admin"
    ) {
      onTab(tabParam);
    }
  }, [searchParams, onTab]);
  return null;
}

const PORTAL_TABS: Array<{ id: RoleType; label: string }> = [
  { id: "patient", label: "Patient Portal" },
  { id: "doctor", label: "Physician Desk" },
  { id: "admin", label: "Clinic Admin" },
];

export default function DashboardPage() {
  const prefersReducedMotion = useReducedMotion();
  const router = useRouter();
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
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] py-10 pb-20">
      <Suspense fallback={null}>
        <TabParamSync onTab={handleTabSync} />
      </Suspense>

      <div className="container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="badge-clinical badge-info mb-3">
              Operations Console
            </span>
            <h1 className="font-display text-[2.25rem] sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--nc-ink)]">
              Clinical portals
            </h1>
            <p className="text-[15px] sm:text-base text-[var(--nc-ink-secondary)] mt-2 max-w-[54ch]">
              Switch between the patient portal, physician clinical desk, and
              clinic administration workspace.
            </p>
          </div>

          {/* Sliding pill switcher */}
          <div
            role="tablist"
            aria-label="Portal views"
            className="flex items-center p-1 sm:p-1.5 rounded-xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] w-full sm:w-auto self-start lg:self-auto"
          >
            {PORTAL_TABS.map(({ id, label }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => handleTabSwitch(id)}
                  className={`relative flex-1 sm:flex-initial min-h-[42px] px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors z-10 ${
                    isActive
                      ? "text-[var(--nc-accent-fg)]"
                      : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dashboard-portal-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : SHARED_PILL_SPRING
                      }
                      className="absolute inset-0 rounded-lg bg-[var(--nc-accent)] shadow-[var(--nc-shadow-sm)] -z-10"
                      aria-hidden="true"
                    />
                  )}
                  {label}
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
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION
            }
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
