"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";
import { UploadCloud } from "lucide-react";
import api from "@/lib/api";

interface UserData {
  name: string;
  email: string;
  phone: string;
  address: {
    line1: string;
    line2: string;
  };
  gender: string;
  dob: string;
  image: string;
}

export default function ProfilePage() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setUserData(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get("/api/user/get-profile");
      if (res.data.success) {
        const u = res.data.userData as UserData;
        if (!u.address) {
          u.address = { line1: "", line2: "" };
        } else if (typeof u.address === "string") {
          try {
            u.address = JSON.parse(u.address) as {
              line1: string;
              line2: string;
            };
          } catch {
            u.address = { line1: String(u.address), line2: "" };
          }
        }
        setUserData(u);
        localStorage.setItem(
          "userData",
          JSON.stringify({ name: u.name, email: u.email, image: u.image || "" })
        );
        window.dispatchEvent(new Event("authChange"));
      } else {
        setUserData(null);
      }
    } catch {
      setUserData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void fetchProfile();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchProfile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!userData) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", userData.name || "");
      formData.append("phone", userData.phone || "");
      formData.append(
        "address",
        JSON.stringify(userData.address || { line1: "", line2: "" })
      );
      formData.append("gender", userData.gender || "Female");
      formData.append("dob", userData.dob || "");
      if (selectedFile) {
        formData.append("image", selectedFile);
      }

      const res = await api.post("/api/user/update-profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        toast.success("Profile updated.");
        setIsEdit(false);
        setSelectedFile(null);
        setPreviewUrl(null);
        const updatedUser = {
          name: userData.name,
          email: userData.email,
          image: res.data.image || userData.image || "",
        };
        localStorage.setItem("userData", JSON.stringify(updatedUser));
        window.dispatchEvent(new Event("authChange"));
        fetchProfile();
      } else {
        toast.error(res.data.message || "Failed to update profile.");
      }
    } catch (err: unknown) {
      const msg = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message || "Failed to save profile."
        : "Failed to save profile.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[var(--nc-canvas)] py-12 px-4">
        <div className="container max-w-3xl space-y-6">
          <div className="h-32 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="h-52 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] animate-pulse" />
            <div className="h-52 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[var(--nc-canvas)] px-4 py-14">
        <div className="max-w-md w-full rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-8 shadow-[var(--nc-shadow-md)] space-y-4">
          <span className="badge-clinical badge-info">Account Settings</span>
          <h1 className="font-display text-[1.875rem] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--nc-ink)]">
            Patient profile
          </h1>
          <p className="text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6]">
            Sign in to view and update your contact details, address, and care
            coordination preferences.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/login" className="btn-primary">
              Sign in to your account
            </Link>
            <Link href="/dashboard/patient" className="btn-secondary">
              Patient portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] py-12 pb-20">
      <div className="container max-w-3xl space-y-6">
        {/* Elevated Profile Header Card */}
        <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)] flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-xl overflow-hidden relative bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15">
              <Image
                src={previewUrl || userData.image || "/assets/profile_pic.png"}
                alt={userData.name}
                fill
                loading="eager"
                sizes="80px"
                className="object-cover object-top"
                unoptimized
              />
            </div>
            {isEdit && (
              <label
                htmlFor="profile-avatar-upload"
                className="absolute -bottom-2 -right-2 rounded-lg bg-[var(--nc-accent)] hover:bg-[var(--nc-accent-hover)] text-[var(--nc-accent-fg)] w-9 h-9 flex items-center justify-center cursor-pointer border-2 border-[var(--nc-surface)] shadow-[var(--nc-shadow-sm)] transition-colors"
                title="Upload profile photo"
              >
                <UploadCloud className="w-4 h-4" aria-hidden="true" />
                <input
                  type="file"
                  id="profile-avatar-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <span className="badge-clinical badge-info mb-2">
              Patient Profile
            </span>
            <h1 className="font-display text-[1.75rem] sm:text-[2.125rem] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--nc-ink)] truncate">
              {userData.name}
            </h1>
            <p className="text-sm text-[var(--nc-ink-muted)] mt-1">
              Personal contact details used for appointments and in-home care
              coordination.
            </p>
          </div>
        </div>

        {/* Profile Form or Readout Cards */}
        {isEdit ? (
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 sm:p-8 shadow-[var(--nc-shadow-sm)] space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={userData.name}
                  onChange={(e) =>
                    setUserData({ ...userData, name: e.target.value })
                  }
                  className="input rounded-lg"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Phone number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={userData.phone || ""}
                  onChange={(e) =>
                    setUserData({ ...userData, phone: e.target.value })
                  }
                  className="input rounded-lg font-mono tabular-nums"
                  placeholder="(212) 480-0192"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-gender"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Gender
                </label>
                <select
                  id="profile-gender"
                  value={userData.gender || "Female"}
                  onChange={(e) =>
                    setUserData({ ...userData, gender: e.target.value })
                  }
                  className="input rounded-lg cursor-pointer"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="profile-dob"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Date of birth
                </label>
                <input
                  id="profile-dob"
                  type="date"
                  value={userData.dob || ""}
                  onChange={(e) =>
                    setUserData({ ...userData, dob: e.target.value })
                  }
                  className="input rounded-lg font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="profile-line1"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Street address
                </label>
                <input
                  id="profile-line1"
                  type="text"
                  value={userData.address.line1 || ""}
                  onChange={(e) =>
                    setUserData({
                      ...userData,
                      address: { ...userData.address, line1: e.target.value },
                    })
                  }
                  className="input rounded-lg"
                  placeholder="Street address"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-line2"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Apartment, city, ZIP
                </label>
                <input
                  id="profile-line2"
                  type="text"
                  value={userData.address.line2 || ""}
                  onChange={(e) =>
                    setUserData({
                      ...userData,
                      address: { ...userData.address, line2: e.target.value },
                    })
                  }
                  className="input rounded-lg"
                  placeholder="Apt, City, NY ZIP"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-[var(--nc-border)]">
              <button
                type="button"
                onClick={() => {
                  setIsEdit(false);
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }}
                className="btn-secondary"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)]">
                <h2 className="font-display text-[1.125rem] font-semibold text-[var(--nc-ink)] pb-3 mb-3 border-b border-[var(--nc-border)]">
                  Contact details
                </h2>
                <dl className="divide-y divide-[var(--nc-border)] text-sm">
                  <div className="py-3">
                    <dt className="text-xs text-[var(--nc-ink-muted)]">
                      Email
                    </dt>
                    <dd className="font-medium text-[var(--nc-ink)] mt-0.5 break-all">
                      {userData.email}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs text-[var(--nc-ink-muted)]">
                      Phone
                    </dt>
                    <dd className="font-mono text-[var(--nc-ink)] tabular-nums mt-0.5">
                      {userData.phone || "Not provided"}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs text-[var(--nc-ink-muted)]">
                      Address
                    </dt>
                    <dd className="text-[var(--nc-ink)] mt-0.5">
                      {userData.address.line1 ? (
                        <>
                          {userData.address.line1}
                          {userData.address.line2 && (
                            <span className="block">
                              {userData.address.line2}
                            </span>
                          )}
                        </>
                      ) : (
                        "Not provided"
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)]">
                <h2 className="font-display text-[1.125rem] font-semibold text-[var(--nc-ink)] pb-3 mb-3 border-b border-[var(--nc-border)]">
                  Personal information
                </h2>
                <dl className="divide-y divide-[var(--nc-border)] text-sm">
                  <div className="py-3">
                    <dt className="text-xs text-[var(--nc-ink-muted)]">
                      Gender
                    </dt>
                    <dd className="text-[var(--nc-ink)] mt-0.5">
                      {userData.gender || "Not specified"}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs text-[var(--nc-ink-muted)]">
                      Date of birth
                    </dt>
                    <dd className="font-mono text-[var(--nc-ink)] tabular-nums mt-0.5">
                      {userData.dob || "Not provided"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsEdit(true)}
                className="btn-primary"
              >
                Edit profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
