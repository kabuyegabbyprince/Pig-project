import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Mail, MessageCircle, Phone } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PartnerImpactSimulator from "@/components/public/PartnerImpactSimulator";
import PublicInquiryForm from "@/components/public/public-inquiry-form";

export const dynamic = "force-dynamic";

export default function PartnerPortalPage() {
  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white antialiased">
      <PublicNavbar activePath="/partner" />

      <main className="relative flex-1 pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden">
        <div
          className="hidden dark:block pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(34,139,78,0.18), transparent 75%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 isoko-page-enter">
          {/* Header */}
          <div className="border-b border-[#DDE3DF] dark:border-[#2E3833] pb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-black dark:text-[#9BAAC0] hover:underline transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-black dark:text-white sm:text-5xl text-balance">
              Partner Portal &amp; Impact Simulator
            </h1>
            <p className="mt-3 max-w-3xl text-sm sm:text-base text-black dark:text-[#C4CEC8]">
              Explore our revolving livestock model, simulate your financial investment impact in real time, and connect directly with Pig Project Rwanda leadership.
            </p>
          </div>

          {/* Interactive Impact Simulator (Accessible with or without signup) */}
          <section id="simulator">
            <PartnerImpactSimulator />
          </section>

          {/* Partnership & Leadership Contact Section */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="isoko-hover-lift rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-6 sm:p-8 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-[#86EFAC]">
                  <Building2 className="h-4 w-4" />
                  <span>Partnership &amp; Investment Tiers</span>
                </div>
                <h3 className="font-isoko-display text-2xl font-bold text-black dark:text-white">
                  Join As an Official Partner
                </h3>
                <p className="text-sm text-black dark:text-[#C4CEC8] leading-relaxed">
                  Sign up to register as an official partner or investor. Once submitted, our Super Admin reviews and approves partnership profiles to maintain rigorous community governance.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/signup?intent=INVEST"
                    className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#1F7A4D] hover:bg-[#17603B] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-all shadow-sm"
                  >
                    <span>Sign Up as Partner / Investor</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/signup?mode=signin"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#C7D4CC] dark:border-[#34403A] bg-white dark:bg-[#141917] px-5 py-2.5 text-xs sm:text-sm font-semibold text-black dark:text-white hover:border-[#1F7A4D] transition-colors"
                  >
                    <span>Partner Sign In</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-6 sm:p-8 space-y-3 shadow-xs">
                <h3 className="font-isoko-display text-lg font-bold text-black dark:text-white">
                  Project Manager &amp; CEO Direct Contacts
                </h3>
                <p className="text-xs text-black dark:text-[#C4CEC8]">
                  For institutional grants, co-investment, or governance questions, reach out directly:
                </p>
                <a
                  href="mailto:pigprojectfund@gmail.com"
                  className="flex items-center gap-2.5 text-xs font-medium text-black dark:text-white hover:underline transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#1F7A4D] dark:text-[#86EFAC]" />
                  <span>pigprojectfund@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/250723729454"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-xs font-medium text-black dark:text-white hover:underline transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#1F7A4D] dark:text-[#86EFAC]" />
                  <span>WhatsApp: +250 723 729 454</span>
                </a>
                <a
                  href="tel:+250781219911"
                  className="flex items-center gap-2.5 text-xs font-medium text-black dark:text-white hover:underline transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#1F7A4D] dark:text-[#86EFAC]" />
                  <span>Tel: +250 781 219 911</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#DDE3DF] dark:border-[#2E3833] bg-white dark:bg-[#1D2421] p-6 sm:p-8 shadow-xs">
              <h3 className="font-isoko-display text-2xl font-bold text-black dark:text-white">
                Send Direct Partnership Inquiry
              </h3>
              <p className="mt-1 mb-6 text-sm text-black dark:text-[#C4CEC8]">
                Submit your inquiry to our leadership team.
              </p>
              <PublicInquiryForm mode="partner" />
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
