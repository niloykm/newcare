"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import { Eye, EyeOff, Check } from "lucide-react";
import api from "@/lib/api";

type Mode = "login" | "register" | "forgot";

function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return fallback;
}

function GoogleOAuthCallbackHandler() {
  const router = useRouter();
  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || hasProcessedRef.current) return;

    const hash = window.location.hash;
    const hashParams = hash ? new URLSearchParams(hash.substring(1)) : null;
    const queryParams = new URLSearchParams(window.location.search);

    const oauthError = hashParams?.get("error") || queryParams.get("error");
    if (oauthError) {
      hasProcessedRef.current = true;
      window.history.replaceState(null, "", window.location.pathname);
      toast.error(
        oauthError === "access_denied"
          ? "Google sign-in was cancelled."
          : `Google sign-in error: ${oauthError}`
      );
      return;
    }

    const accessToken = hashParams?.get("access_token");
    if (!accessToken) return;

    hasProcessedRef.current = true;
    window.history.replaceState(null, "", window.location.pathname);

    const exchangeToken = async () => {
      const toastId = toast.loading("Completing Google sign-in...");
      try {
        const res = await api.post(
          "/api/user/google-auth-token",
          { accessToken },
          { timeout: 20000 }
        );
        if (res.data.success) {
          localStorage.setItem("token", res.data.token);
          if (res.data.userData) {
            localStorage.setItem("userData", JSON.stringify(res.data.userData));
          }
          window.dispatchEvent(new Event("authChange"));
          toast.success("Signed in with Google.", { id: toastId });
          router.replace("/");
        } else {
          toast.error(res.data.message || "Google sign-in failed.", {
            id: toastId,
          });
        }
      } catch (err: unknown) {
        if (
          axios.isAxiosError(err) &&
          (err.code === "ECONNABORTED" ||
            !err.response ||
            err.response.status >= 500)
        ) {
          toast.error(
            "Authentication service is currently unavailable. Please try again shortly.",
            { id: toastId }
          );
        } else {
          toast.error(
            getErrorMessage(err, "Google sign-in failed. Please try again."),
            { id: toastId }
          );
        }
      }
    };

    exchangeToken();
  }, [router]);

  return null;
}

function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const [forgotStep, setForgotStep] = useState<"request" | "reset">("request");
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleGoogleOAuth = useCallback(() => {
    const clientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();
    if (!clientId) {
      toast.error("Google sign-in is not configured for this environment.");
      return;
    }
    setGoogleLoading(true);
    const redirectUri =
      typeof window !== "undefined"
        ? `${window.location.origin}/login`
        : "https://newcare.vercel.app/login";
    const googleAuthUrl = new URL(
      "https://accounts.google.com/o/oauth2/v2/auth"
    );
    googleAuthUrl.searchParams.set("client_id", clientId);
    googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
    googleAuthUrl.searchParams.set("response_type", "token");
    googleAuthUrl.searchParams.set("scope", "openid email profile");
    googleAuthUrl.searchParams.set("prompt", "select_account");
    window.location.href = googleAuthUrl.toString();
  }, []);

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/user/forgot-password", {
        email: forgotEmail,
      });
      if (res.data.success) {
        toast.success(res.data.message || "Recovery instructions sent.");
        setForgotStep("reset");
      } else {
        toast.error(res.data.message || "Failed to process request.");
      }
    } catch (err: unknown) {
      toast.error(
        getErrorMessage(err, "Unable to process password reset request.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetCode.trim() || !newPassword) {
      toast.error("Please enter both the reset code and new password.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/api/user/reset-password", {
        email: forgotEmail,
        token: resetCode,
        newPassword,
      });
      if (res.data.success) {
        toast.success(res.data.message || "Password updated.");
        setMode("login");
        setForm((prev) => ({ ...prev, email: forgotEmail, password: "" }));
        setForgotStep("request");
        setResetCode("");
        setNewPassword("");
      } else {
        toast.error(res.data.message || "Password reset failed.");
      }
    } catch (err: unknown) {
      toast.error(
        getErrorMessage(err, "Failed to reset password. Check your code.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error("Please complete all required fields.");
      return;
    }
    if (mode === "register" && !form.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/user/login" : "/api/user/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password };

      const res = await api.post(endpoint, payload);
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        if (res.data.userData) {
          localStorage.setItem("userData", JSON.stringify(res.data.userData));
        }
        window.dispatchEvent(new Event("authChange"));
        toast.success(mode === "login" ? "Signed in." : "Account created.");
        router.push("/");
      } else {
        toast.error(res.data.message || "Authentication failed.");
      }
    } catch (err: unknown) {
      toast.error(
        getErrorMessage(err, "Authentication failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[var(--color-paper)] px-4 py-14">
      <div className="w-full max-w-md">
        <div className="pb-6 border-b-2 border-[var(--color-rule-ink)] mb-6">
          <h1 className="font-display text-[2.25rem] sm:text-[2.5rem] font-normal leading-[1.06] text-[var(--color-ink)]">
            {mode === "login"
              ? "Sign in to NewCare"
              : mode === "register"
                ? "Create patient account"
                : "Reset password"}
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-2">
            {mode === "login"
              ? "Access your care schedule, appointments, and digital check-in passes."
              : mode === "register"
                ? "Set up your patient and family coordination account."
                : "Enter your account email to receive a password recovery code."}
          </p>
        </div>

        {mode !== "forgot" ? (
          <div>
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 border border-[var(--color-field-edge)] divide-x divide-[var(--color-field-edge)] mb-6"
            >
              {(["login", "register"] as const).map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(m)}
                    className={`min-h-[48px] text-sm font-medium cursor-pointer transition-colors ${
                      active
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                    }`}
                  >
                    {m === "login" ? "Sign in" : "Register"}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                  >
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="Claire Bennett"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input"
                    required
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    placeholder={
                      mode === "register"
                        ? "Minimum 8 characters"
                        : "Enter your password"
                    }
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="input pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-0 w-12 h-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {mode === "login" && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(form.email);
                      setMode("forgot");
                      setForgotStep("request");
                    }}
                    className="inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--color-accent-link)] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="btn-primary w-full"
              >
                {loading
                  ? "Processing..."
                  : mode === "login"
                    ? "Sign in"
                    : "Create account"}
              </button>
            </form>

            <div className="flex items-center my-6 gap-3">
              <div className="flex-1 h-px bg-[var(--color-rule)]" />
              <span className="text-xs text-[var(--color-muted)]">or</span>
              <div className="flex-1 h-px bg-[var(--color-rule)]" />
            </div>

            <button
              type="button"
              id="google-signin-btn"
              onClick={handleGoogleOAuth}
              disabled={loading || googleLoading}
              className="btn-secondary w-full"
            >
              <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="currentColor"
                  fillOpacity="0.85"
                  d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"
                />
              </svg>
              <span>
                {googleLoading ? "Redirecting..." : "Continue with Google"}
              </span>
            </button>
          </div>
        ) : (
          <div>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="loom-link text-sm text-[var(--color-ink)] mb-6 cursor-pointer"
            >
              Back to sign in
            </button>

            {forgotStep === "request" ? (
              <form onSubmit={handleForgotRequest} className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                  >
                    Registered email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="name@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="input"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full"
                >
                  {loading ? "Sending code..." : "Send recovery code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="p-4 bg-[var(--color-ok-bg)] border border-[var(--color-ok-border)] flex items-start gap-2.5 text-sm text-[var(--color-ink)]">
                  <Check
                    className="w-4 h-4 text-[var(--color-ok)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Enter the verification code sent to{" "}
                    <strong>{forgotEmail}</strong>.
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="reset-code"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                  >
                    Verification code
                  </label>
                  <input
                    id="reset-code"
                    type="text"
                    placeholder="6-digit code"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="input font-mono tabular-nums"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                  >
                    New password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Minimum 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="input pr-12"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-0 w-12 h-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full"
                >
                  {loading ? "Updating..." : "Update password"}
                </button>
              </form>
            )}
          </div>
        )}

        <p className="mt-8 pt-6 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
          Questions about clinical privacy or account access? Review{" "}
          <Link
            href="/about"
            className="text-[var(--color-accent-link)] hover:underline font-medium"
          >
            clinical standards
          </Link>{" "}
          or{" "}
          <Link
            href="/contact"
            className="text-[var(--color-accent-link)] hover:underline font-medium"
          >
            contact support
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <>
      <Suspense fallback={null}>
        <GoogleOAuthCallbackHandler />
      </Suspense>
      <LoginForm />
    </>
  );
}
