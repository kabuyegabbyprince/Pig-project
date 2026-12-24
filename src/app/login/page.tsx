"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { credentialsSignIn } from "@/lib/client-auth";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

import { SIGN_IN_ROLE_OPTIONS, normalizeRoleValue } from "@/lib/roles";
import HeroBackgroundSlideshow from "@/components/public/HeroBackgroundSlideshow";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registeredParam = searchParams.get("registered") === "1";
  const identifierParam = searchParams.get("identifier") || "";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState(identifierParam);
  const [selectedRole, setSelectedRole] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    urlError === "CredentialsSignin"
      ? "Invalid email/telephone or password. Please verify your credentials."
      : urlError
        ? "Authentication could not be completed. Please try again."
        : ""
  );
  const [successMessage, setSuccessMessage] = useState(
    registeredParam
      ? "Account created successfully! Please sign in with your credentials."
      : ""
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");
    setSuccessMessage("");

    const trimmedIdentifier = email.trim();
    const cleanIdentifier = trimmedIdentifier.includes("@")
      ? trimmedIdentifier.toLowerCase()
      : trimmedIdentifier;

    try {
      const res = await credentialsSignIn({
        email: cleanIdentifier,
        password,
        selectedRole: selectedRole.trim(),
      });

      if (res?.error) {
        if (res.error === "ROLE_REQUIRED") {
          setError("Please select your staff role to sign in.");
        } else if (res.error.startsWith("ROLE_MISMATCH")) {
          const parts = res.error.split(":");
          const actualRole = parts[1] ? parts[1].replace(/_/g, " ") : "another role";
          setError(`Invalid role selected. Your account credentials belong to ${actualRole}. Please select your correct account/role.`);
        } else if (res.error === "CredentialsSignin") {
          setError("Invalid email/telephone or password. Please verify your credentials.");
        } else {
          setError(res.error || "Unable to sign in right now. Please try again.");
        }
        setLoading(false);
        return;
      }

      if (res?.ok) {
        setLoading(false);
        setSuccessMessage("Credentials verified! Loading your authorized workspace...");

        try {
          const sessionRes = await fetch("/api/auth/session", {
            credentials: "same-origin",
            cache: "no-store",
          });
          const sessionData = await sessionRes.json();
          const userRole = normalizeRoleValue(sessionData?.user?.role);

          let target = "/dashboard";
          if (userRole === "SUPER_ADMIN") {
            target = "/dashboard/admin";
          } else if (userRole === "PROJECT_MANAGER") {
            target = "/dashboard/gebyian";
          } else if (
            userRole === "CELL_MANAGER" ||
            userRole === "COOPERATIVE_LEADER" ||
            userRole === "COOPERATIVE_MEMBER"
          ) {
            target = "/dashboard/field";
          } else if (userRole === "VETERINARIAN") {
            target = "/dashboard/vet";
          } else if (userRole === "FINANCE_OFFICER") {
            target = "/dashboard/finance";
          }

          router.push(target);
          router.refresh();
        } catch {
          router.push("/dashboard");
          router.refresh();
        }
      } else {
        setError("Unable to sign in right now. Please try again.");
        setLoading(false);
      }
    } catch {
      setError("Unable to connect to the sign-in service. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="isoko-site relative min-h-screen flex flex-col items-center justify-center bg-[#0B121E] text-[#F5F7FB] px-4 py-12 overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <HeroBackgroundSlideshow variant="ambient" />
      </div>
      <div className="relative z-10 w-full max-w-md isoko-page-enter">
        <div className="text-center mb-7">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#9BAAC0] hover:text-[#166534] dark:hover:text-[#86EFAC] transition-colors mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to public website</span>
          </Link>
          <div className="flex justify-center">
            <div className="keep-light inline-flex items-center justify-center rounded-2xl bg-white px-4 py-2.5 shadow-lg border border-[#C7D4CC] transition-transform duration-300 hover:scale-105">
              <img src="/pplog-.png?v=4" alt="Pig Project Rwanda" className="h-14 w-auto object-contain" />
            </div>
          </div>
          <h1 className="font-isoko-display mt-5 text-3xl font-bold tracking-tight text-[#F5F7FB]">
            Operations <span className="isoko-text-gradient">Workspace</span>
          </h1>
          <p className="mt-1.5 text-xs text-[#9BAAC0]">
            Sign in with your authorized credentials
          </p>
        </div>

        <div className="rounded-2xl border border-[#253752] bg-[#101A2B]/95 backdrop-blur-md p-6 sm:p-8 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]">
          {loading && (
            <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-[#253752] bg-[#162338] p-3 text-xs font-medium text-[#F5F7FB]">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1F7A4D]" />
              <span>Verifying credentials and loading workspace...</span>
            </div>
          )}

          {successMessage && !loading && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/12 p-3 text-xs font-medium text-emerald-700 dark:text-[#86EFAC]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#86EFAC] mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/45 bg-rose-500/12 p-3 text-xs font-medium text-rose-700 dark:text-[#fca5a5]">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0] mb-1.5">
                Email or Telephone
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6B7D96]">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 border border-[#253752] rounded-lg text-sm bg-[#0B121E] text-[#F5F7FB] placeholder:text-[#6B7D96] focus:bg-[#0B121E] focus:border-[#1F7A4D] focus:ring-2 focus:ring-[#1F7A4D]/25 outline-none transition-all disabled:opacity-60"
                  placeholder="name@example.com or +250 788 000 000"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Staff Role
                </label>
                <span className="text-[11px] text-[#6B7D96]">
                  Select your assigned role
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6B7D96]">
                  <Briefcase className="h-4 w-4" />
                </div>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  disabled={loading}
                  className="block w-full pl-9 pr-8 py-2.5 border border-[#253752] rounded-lg text-sm bg-[#0B121E] text-[#F5F7FB] focus:bg-[#0B121E] focus:border-[#1F7A4D] focus:ring-2 focus:ring-[#1F7A4D]/25 outline-none transition-all disabled:opacity-60 cursor-pointer"
                >
                  <option value="">-- Select Staff Role --</option>
                  {SIGN_IN_ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0] mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#6B7D96]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-10 py-2.5 border border-[#253752] rounded-lg text-sm bg-[#0B121E] text-[#F5F7FB] placeholder:text-[#6B7D96] focus:bg-[#0B121E] focus:border-[#1F7A4D] focus:ring-2 focus:ring-[#1F7A4D]/25 outline-none transition-all disabled:opacity-60"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6B7D96] hover:text-[#F5F7FB] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="isoko-hover-glow w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-bold text-white bg-[#1F7A4D] hover:bg-[#17603B] shadow-lg shadow-[#1F7A4D]/25 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer mt-2"
            >
              {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2 text-white" /> : null}
              {loading ? "Signing in..." : "Sign In to Workspace"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#253752] pt-4 text-center space-y-2">
            <p className="text-xs text-[#9BAAC0]">
              Partner, investor, or donor?{" "}
              <Link href="/signup?mode=signin" className="font-semibold text-[#166534] dark:text-[#86EFAC] hover:underline">
                Use Partner Sign In
              </Link>
            </p>
            <p className="text-[11px] text-[#6B7D96]">
              Value Protocols Rwanda &bull; Revolving Livestock Platform
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0B121E] text-sm text-[#9BAAC0]">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#F68211]" />
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
