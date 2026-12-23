"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, ShieldCheck, TrendingUp } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import HeroBackgroundSlideshow from "@/components/public/HeroBackgroundSlideshow";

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
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased flex flex-col">
      <PublicNavbar activePath="/partner" />

      <main className="relative flex-1 flex items-center justify-center py-14 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <HeroBackgroundSlideshow variant="ambient" />
        <div className="relative z-10 w-full max-w-md space-y-8 bg-[#101A2B]/95 backdrop-blur-md p-8 rounded-2xl border border-[#253752] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] isoko-page-enter">
          <div>
            <Link
              href="/partner"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9BAAC0] hover:text-[#F68211] transition-colors mb-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Partner Portal</span>
            </Link>
            <h1 className="font-isoko-display text-3xl font-bold tracking-tight text-[#F5F7FB]">
              Join <span className="isoko-text-gradient">Pig Project Rwanda</span>
            </h1>
            <p className="mt-2 text-sm text-[#9BAAC0]">
              Choose how you would like to participate in our sustainable revolving fund.
            </p>
          </div>

          {successMsg ? (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-5 text-sm text-emerald-200 space-y-3">
              <div className="font-semibold flex items-center gap-2 text-emerald-300">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <span>Registration Submitted</span>
              </div>
              <p>{successMsg}</p>
              {intent === "INVEST" && (
                <Link
                  href="/login"
                  className="inline-block font-semibold text-[#FFB347] hover:underline"
                >
                  Proceed to Login &rarr;
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-lg bg-[#F68211]/12 p-3 text-xs font-medium text-[#fca5a5] border border-[#F68211]/40">
                  {error}
                </div>
              )}

              {/* Intent Selection (Donate default) */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Participation Intent
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIntent("DONATE")}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      intent === "DONATE"
                        ? "border-[#F68211] bg-[#F68211]/15 text-[#F5F7FB] shadow-[0_0_24px_-8px_rgba(246,130,17,0.5)]"
                        : "border-[#253752] bg-[#0B121E] text-[#9BAAC0] hover:border-[#F68211]/50 hover:text-[#F5F7FB]"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${intent === "DONATE" ? "text-[#F68211]" : "text-[#6B7D96]"}`} />
                    <span>Donate (Default)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntent("INVEST")}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      intent === "INVEST"
                        ? "border-[#FFB347] bg-[#FFB347]/15 text-[#F5F7FB] shadow-[0_0_24px_-8px_rgba(255,179,71,0.45)]"
                        : "border-[#253752] bg-[#0B121E] text-[#9BAAC0] hover:border-[#FFB347]/50 hover:text-[#F5F7FB]"
                    }`}
                  >
                    <TrendingUp className={`h-4 w-4 ${intent === "INVEST" ? "text-[#FFB347]" : "text-[#6B7D96]"}`} />
                    <span>Invest / Partner</span>
                  </button>
                </div>
                {intent === "INVEST" && (
                  <p className="text-[11px] text-[#FFB347] font-medium">
                    * Partnership &amp; Investor accounts require Super Admin approval upon registration.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Full Name / Organization Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jean Bosco or Global Fund"
                  className="mt-1.5 w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
                />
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
                  placeholder="e.g. partner@example.com or 0780000000"
                  className="mt-1.5 w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9BAAC0]">
                  Password (6+ characters)
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="isoko-hover-glow w-full rounded-lg bg-[#F68211] py-3 text-sm font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all shadow-lg shadow-[#F68211]/25 cursor-pointer disabled:opacity-50"
              >
                {loading ? "Creating Account..." : intent === "INVEST" ? "Submit Partner Application" : "Complete Registration"}
              </button>

              <div className="text-center text-xs text-[#9BAAC0]">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[#FFB347] hover:underline">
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
