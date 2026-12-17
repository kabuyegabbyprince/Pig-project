"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, ShieldCheck, TrendingUp } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [intent, setIntent] = useState<"DONATE" | "INVEST">("DONATE"); // Donate selected by default
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          password,
          signupIntent: intent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
      }

      if (intent === "INVEST") {
        setSuccessMsg(
          "Partner / Investor account registered successfully! Your account is pending Super Admin review and approval. You will be able to log in once approved."
        );
      } else {
        setSuccessMsg("Account created successfully! Redirecting to login...");
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased flex flex-col">
      <PublicNavbar activePath="/partner" />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <div>
            <Link
              href="/partner"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827] mb-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Partner Portal</span>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-[#101827]">
              Join Pig Project Rwanda
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Choose how you would like to participate in our sustainable revolving fund.
            </p>
          </div>

          {successMsg ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900 space-y-3">
              <div className="font-semibold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <span>Registration Submitted</span>
              </div>
              <p>{successMsg}</p>
              {intent === "INVEST" && (
                <Link
                  href="/login"
                  className="inline-block font-semibold text-[#B85400] hover:underline"
                >
                  Proceed to Login &rarr;
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-800 border border-red-200">
                  {error}
                </div>
              )}

              {/* Intent Selection (Donate default) */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  Participation Intent
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIntent("DONATE")}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      intent === "DONATE"
                        ? "border-[#FF8A00] bg-[#FFF4E5] text-[#101827]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-slate-300"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${intent === "DONATE" ? "text-[#FF8A00]" : "text-slate-400"}`} />
                    <span>Donate (Default)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntent("INVEST")}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      intent === "INVEST"
                        ? "border-[#FF8A00] bg-[#FFF4E5] text-[#101827]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-slate-300"
                    }`}
                  >
                    <TrendingUp className={`h-4 w-4 ${intent === "INVEST" ? "text-[#FF8A00]" : "text-slate-400"}`} />
                    <span>Invest / Partner</span>
                  </button>
                </div>
                {intent === "INVEST" && (
                  <p className="text-[11px] text-[#B85400] font-medium">
                    * Partnership &amp; Investor accounts require Super Admin approval upon registration.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  Full Name / Organization Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jean Bosco or Global Fund"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#101827] focus:border-[#FF8A00] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  Email Address or Telephone
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. partner@example.com or 0780000000"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#101827] focus:border-[#FF8A00] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  Password (6+ characters)
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#101827] focus:border-[#FF8A00] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#101827] py-3 text-sm font-semibold text-white hover:bg-[#1F2937] transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              >
                {loading ? "Creating Account..." : intent === "INVEST" ? "Submit Partner Application" : "Complete Registration"}
              </button>

              <div className="text-center text-xs text-[#475569]">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[#B85400] hover:underline">
                  Log in
                </Link>
              </div>
            </form>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
