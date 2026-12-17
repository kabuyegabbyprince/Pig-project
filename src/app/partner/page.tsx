import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Mail, MessageCircle, Phone } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PartnerImpactSimulator from "@/components/public/PartnerImpactSimulator";
import PublicInquiryForm from "@/components/public/public-inquiry-form";

export const dynamic = "force-dynamic";

export default function PartnerPortalPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/partner" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="border-b border-[#E2E8F0] pb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-5xl text-balance">
              Partner Portal &amp; Impact Simulator
            </h1>
            <p className="mt-3 max-w-3xl text-sm sm:text-base text-[#475569]">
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
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B85400]">
                  <Building2 className="h-4 w-4" />
                  <span>Partnership &amp; Investment Tiers</span>
                </div>
                <h3 className="text-xl font-bold text-[#101827]">
                  Join As an Official Partner
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Sign up to register as an official partner or investor. Once submitted, our Super Admin reviews and approves partnership profiles to maintain rigorous community governance.
                </p>
                <div className="pt-2">
                  <Link
                    href="/signup?intent=INVEST"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#FF8A00] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#101827] hover:bg-[#E67600] transition-colors"
                  >
                    <span>Sign Up as Partner / Investor</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 sm:p-8 space-y-3">
                <h3 className="text-base font-bold text-[#101827]">
                  Project Manager &amp; CEO Direct Contacts
                </h3>
                <p className="text-xs text-[#475569]">
                  For institutional grants, co-investment, or governance questions, reach out directly:
                </p>
                <a
                  href="mailto:pigprojectfund@gmail.com"
                  className="flex items-center gap-2.5 text-xs font-medium text-[#101827] hover:text-[#B85400]"
                >
                  <Mail className="h-4 w-4 text-[#B85400]" />
                  <span>pigprojectfund@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/250723729454"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-xs font-medium text-[#101827] hover:text-[#B85400]"
                >
                  <MessageCircle className="h-4 w-4 text-[#B85400]" />
                  <span>WhatsApp: +250 723 729 454</span>
                </a>
                <a
                  href="tel:+250781219911"
                  className="flex items-center gap-2.5 text-xs font-medium text-[#101827] hover:text-[#B85400]"
                >
                  <Phone className="h-4 w-4 text-[#B85400]" />
                  <span>Tel: +250 781 219 911</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <h3 className="text-xl font-bold text-[#101827]">
                Send Direct Partnership Inquiry
              </h3>
              <p className="mt-1 mb-6 text-sm text-[#475569]">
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
