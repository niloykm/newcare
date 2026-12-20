"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useStore, RoleType } from "@/store/useStore";
import PatientDashboardView from "@/components/dashboard/PatientDashboardView";
import DoctorDashboardView from "@/components/dashboard/DoctorDashboardView";
import AdminDashboardView from "@/components/dashboard/AdminDashboardView";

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

const PORTAL_TABS: Array<{ id: RoleType; label: string }> = [
  { id: "patient", label: "Patient portal" },
  { id: "doctor", label: "Physician desk" },
  { id: "admin", label: "Clinic administration" },
];

export default function DashboardPage() {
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
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] py-10 pb-20">
      <Suspense fallback={null}>
        <TabParamSync onTab={handleTabSync} />
      </Suspense>

      <div className="container">
        <div className="pb-6">
          <h1 className="font-display text-[2.25rem] sm:text-[2.75rem] font-normal leading-[1.04] text-[var(--color-ink)]">
            Clinical portals
          </h1>
          <p className="text-base text-[var(--color-muted)] mt-2 max-w-[54ch]">
            Switch between the patient portal, physician clinical desk, and clinic administration ledger.
          </p>
        </div>

        {/* Flat ink-ruled portal tab strip */}
        <div
          role="tablist"
          aria-label="Portal views"
          className="border-b-2 border-[var(--color-rule-ink)] flex flex-nowrap overflow-x-auto gap-5 sm:gap-7 mb-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                className={`shrink-0 min-h-[48px] pb-3 -mb-[2px] border-b-2 text-sm sm:text-[15px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  isActive
                    ? "border-[var(--color-accent-link)] text-[var(--color-ink)]"
                    : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {activeTab === "patient" && <PatientDashboardView />}
        {activeTab === "doctor" && <DoctorDashboardView />}
        {activeTab === "admin" && <AdminDashboardView />}
      </div>
    </div>
  );
}
