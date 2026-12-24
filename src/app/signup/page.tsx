"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { credentialsSignIn } from "@/lib/client-auth";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import HeroBackgroundSlideshow from "@/components/public/HeroBackgroundSlideshow";

function PartnerAccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode = searchParams.get("mode") === "signin" ? "signin" : "signup";
  const initialIntent = searchParams.get("intent") === "INVEST" ? "INVEST" : "DONATE";
  const amountParam = Number(searchParams.get("amount"));
  const initialAmount =
    Number.isFinite(amountParam) && amountParam >= 50000
      ? String(Math.round(amountParam))
      : initialIntent === "INVEST"
      ? "1500000"
      : "300000";

  const [mode, setMode] = useState<"signin" | "signup">(initialMode);

  // Sign-In state
  const [signInContact, setSignInContact] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInLoading, setSignInLoading] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signInSuccess, setSignInSuccess] = useState<string | null>(null);

  // Sign-Up state
  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [intent, setIntent] = useState<"DONATE" | "INVEST">(initialIntent);
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [signUpError, setSignUpError] = useState<string | null>(null);
  const [signUpSuccess, setSignUpSuccess] = useState<{
    message: string;
    pendingApproval: boolean;
    loginIdentifier: string;
  } | null>(null);

  const switchMode = (nextMode: "signin" | "signup") => {
    setMode(nextMode);
    setSignInError(null);
    setSignUpError(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signInLoading) return;
    setSignInError(null);
    setSignInSuccess(null);
    setSignInLoading(true);

    const trimmed = signInContact.trim();
    const cleanIdentifier = trimmed.includes("@") ? trimmed.toLowerCase() : trimmed;

    try {
      const res = await credentialsSignIn({
        email: cleanIdentifier,
        password: signInPassword,
        selectedRole: "PARTNER",
      });

      if (res?.error) {
        if (res.error === "PENDING_APPROVAL") {
          setSignInError(
            "Your Partner / Investor account is still pending Super Admin review and approval. Once activated, you can sign in right here to view your impact and ROI dashboard."
          );
        } else if (res.error.startsWith("ROLE_MISMATCH")) {
          setSignInError(
            "This sign-in form is exclusively for Partners, Investors, and Donors. If you are a staff member, please use the Staff Login link below."
          );
        } else if (res.error === "CredentialsSignin") {
          setSignInError(
            "Invalid email/telephone or password. Please verify your credentials and try again."
          );
        } else {
          setSignInError("Unable to sign in right now. Please try again.");
        }
        setSignInLoading(false);
        return;
      }

      if (res?.ok) {
        setSignInSuccess("Signed in! Opening your Partner & Investor Portal...");
        router.push("/partner/dashboard");
        router.refresh();
      } else {
        setSignInError("Unable to sign in right now. Please try again.");
        setSignInLoading(false);
      }
    } catch {
      setSignInError("Unable to connect to the sign-in service. Please try again.");
      setSignInLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpLoading) return;
    setSignUpError(null);
    setSignUpLoading(true);

    const parsedAmount = Number(initialAmount.replace(/,/g, "").trim());

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          organizationName: organizationName.trim() || undefined,
          contact,
          password,
          signupIntent: intent,
          commitmentAmountRwf: Number.isFinite(parsedAmount) ? parsedAmount : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      const pendingApproval = Boolean(data.pendingApproval);
      const loginIdentifier = String(data.loginIdentifier || contact.trim());

      setSignUpSuccess({
        pendingApproval,
        loginIdentifier,
        message: pendingApproval
          ? "Partner / Investor application submitted! Our Super Admin will review and activate your account shortly. Once approved, sign in on the Partner Sign In tab to track your ROI and impact."
          : "Your Donor / Supporter account is active! Sign in now on the Partner Sign In tab to track community impact and project transparency.",
      });
      setSignInContact(loginIdentifier);
    } catch (err) {
      setSignUpError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setSignUpLoading(false);
    }
  };

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased flex flex-col">
      <PublicNavbar activePath="/partner" />

      <main className="relative flex-1 flex items-center justify-center py-12 sm:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <HeroBackgroundSlideshow variant="ambient" />

        <div className="relative z-10 w-full max-w-lg bg-[#101A2B]/95 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-[#253752] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] space-y-6 isoko-page-enter">
          <div>
            <Link
              href="/partner"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#166534] dark:hover:text-[#86EFAC] transition-colors mb-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Partner Portal</span>
            </Link>
            <h1 className="font-isoko-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F7FB]">
              Partner &amp; Investor <span className="isoko-text-gradient">Access</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#9BAAC0]">
              {mode === "signin"
                ? "Sign in to view your personal impact metrics, projected ROI, and live revolving-fund transparency."
                : "Create your partner, investor, or donor account to track impact and projected returns."}
            </p>
          </div>

          {/* Dedicated Partner Sign-In / Sign-Up Tabs */}
          <div
            role="tablist"
            aria-label="Partner account access"
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#253752] bg-[#0B121E] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => switchMode("signin")}
              className={`rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                mode === "signin"
                  ? "bg-[#1F7A4D] text-white shadow-sm"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Partner Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => switchMode("signup")}
              className={`rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                mode === "signup"
                  ? "bg-[#1F7A4D] text-white shadow-sm"
                  : "text-[#9BAAC0] hover:text-[#F5F7FB]"
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === "signin" ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              {signInSuccess && (
                <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/12 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                  <span>{signInSuccess}</span>
                </div>
              )}

              {signInError && (
                <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/45 bg-rose-500/12 p-3 text-xs font-medium text-rose-700 dark:text-[#fca5a5]">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                  <span>{signInError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0] mb-1.5">
                  Email Address or Telephone
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#6B7D96]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    required
                    disabled={signInLoading}
                    value={signInContact}
                    onChange={(e) => setSignInContact(e.target.value)}
                    placeholder="partner@example.com or 0780000000"
                    className="w-full rounded-lg border border-[#253752] bg-[#0B121E] pl-9 pr-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#1F7A4D] focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]/25 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#6B7D96]">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showSignInPassword ? "text" : "password"}
                    required
                    disabled={signInLoading}
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-[#253752] bg-[#0B121E] pl-9 pr-10 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#1F7A4D] focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]/25 transition-all disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword((v) => !v)}
                    aria-label={showSignInPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#6B7D96] hover:text-[#F5F7FB]"
                  >
                    {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#253752] bg-[#0B121E]/70 p-3 text-xs text-[#9BAAC0] flex items-start gap-2.5">
                <TrendingUp className="h-4 w-4 text-[#166534] dark:text-[#86EFAC] shrink-0 mt-0.5" />
                <span>
                  Track your <strong className="text-[#F5F7FB]">impact metrics</strong>,{" "}
                  <strong className="text-[#F5F7FB]">ROI projections</strong>, herd growth, and live cooperative pass-on progress.
                </span>
              </div>

              <button
                type="submit"
                disabled={signInLoading}
                className="isoko-hover-glow w-full flex items-center justify-center gap-2 rounded-lg bg-[#1F7A4D] py-3 text-sm font-bold text-white hover:bg-[#17603B] transition-all shadow-lg shadow-[#1F7A4D]/25 cursor-pointer disabled:opacity-60"
              >
                {signInLoading && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                <span>{signInLoading ? "Signing in..." : "Sign In to Investor & Impact Portal"}</span>
              </button>

              <p className="text-center text-xs text-[#9BAAC0] pt-1">
                Don&apos;t have a partner account yet?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="font-semibold text-[#166534] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Create one
                </button>
              </p>
            </form>
          ) : signUpSuccess ? (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-5 text-sm text-emerald-800 dark:text-emerald-200 space-y-4">
              <div className="font-semibold flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {signUpSuccess.pendingApproval
                    ? "Application Submitted"
                    : "Partner Account Ready"}
                </span>
              </div>
              <p className="leading-relaxed text-xs sm:text-sm">{signUpSuccess.message}</p>
              <button
                type="button"
                onClick={() => {
                  setSignUpSuccess(null);
                  setSignInContact(signUpSuccess.loginIdentifier);
                  switchMode("signin");
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1F7A4D] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#17603B] transition-colors cursor-pointer"
              >
                <span>Go to Partner Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              {signUpError && (
                <div className="flex items-start gap-2.5 rounded-lg bg-rose-500/12 p-3 text-xs font-medium text-rose-700 dark:text-[#fca5a5] border border-rose-500/40">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                  <span>{signUpError}</span>
                </div>
              )}

              {/* Intent Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Participation Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIntent("DONATE")}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      intent === "DONATE"
                        ? "border-[#1F7A4D] bg-[#D6EFE0] dark:bg-[#228B4E]/20 text-[#0A0D0B] dark:text-[#F5F7FB] shadow-[0_0_24px_-8px_rgba(31,122,77,0.35)]"
                        : "border-[#253752] bg-[#0B121E] text-[#9BAAC0] hover:border-[#1F7A4D]/50 hover:text-[#F5F7FB]"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${intent === "DONATE" ? "text-[#1F7A4D] dark:text-[#86EFAC]" : "text-[#6B7D96]"}`} />
                    <span>Donate / Supporter</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntent("INVEST")}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      intent === "INVEST"
                        ? "border-[#1F7A4D] bg-[#D6EFE0] dark:bg-[#228B4E]/20 text-[#0A0D0B] dark:text-[#F5F7FB] shadow-[0_0_24px_-8px_rgba(31,122,77,0.35)]"
                        : "border-[#253752] bg-[#0B121E] text-[#9BAAC0] hover:border-[#1F7A4D]/50 hover:text-[#F5F7FB]"
                    }`}
                  >
                    <TrendingUp className={`h-4 w-4 ${intent === "INVEST" ? "text-[#1F7A4D] dark:text-[#86EFAC]" : "text-[#6B7D96]"}`} />
                    <span>Invest / Partner</span>
                  </button>
                </div>
                <p className="text-[11px] text-[#9BAAC0]">
                  {intent === "INVEST" ? (
                    <span className="text-[#166534] dark:text-[#86EFAC]">
                      Investor &amp; official partner accounts are reviewed by our Super Admin before activation.
                    </span>
                  ) : (
                    <span>
                      Donors get immediate access to the Partner Impact Portal to follow supported households.
                    </span>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jean Bosco"
                    className="mt-1.5 w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#1F7A4D] focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]/25 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                    Organization (Optional)
                  </label>
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g. Impact Fund Ltd"
                    className="mt-1.5 w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#1F7A4D] focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]/25 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Email Address or Telephone
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="partner@example.com or 0780000000"
                  className="mt-1.5 w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#1F7A4D] focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]/25 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Password (6+ characters)
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showSignUpPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 pr-10 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#1F7A4D] focus:outline-none focus:ring-2 focus:ring-[#1F7A4D]/25 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword((v) => !v)}
                    aria-label={showSignUpPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#6B7D96] hover:text-[#F5F7FB]"
                  >
                    {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={signUpLoading}
                className="isoko-hover-glow w-full flex items-center justify-center gap-2 rounded-lg bg-[#1F7A4D] py-3 text-sm font-bold text-white hover:bg-[#17603B] transition-all shadow-lg shadow-[#1F7A4D]/25 cursor-pointer disabled:opacity-50"
              >
                {signUpLoading && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                <span>
                  {signUpLoading
                    ? "Creating Account..."
                    : intent === "INVEST"
                    ? "Submit Partner Application"
                    : "Create Supporter Account"}
                </span>
              </button>

              <p className="text-center text-xs text-[#9BAAC0] pt-1">
                Already registered as a partner?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="font-semibold text-[#166534] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  Sign in here
                </button>
              </p>
            </form>
          )}

          <div className="border-t border-[#253752] pt-3.5 text-center text-[11px] text-[#6B7D96]">
            Are you a field or admin staff member?{" "}
            <Link href="/login" className="text-[#9BAAC0] hover:text-[#166534] dark:hover:text-[#86EFAC] underline">
              Staff Login
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0B121E] text-sm text-[#9BAAC0]">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#1F7A4D]" />
          Loading Partner Portal...
        </div>
      }
    >
      <PartnerAccessContent />
    </Suspense>
  );
}
