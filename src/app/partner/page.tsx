import Link from "next/link";
import { ArrowLeft, Building2, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PublicInquiryForm from "@/components/public/public-inquiry-form";

export const dynamic = "force-dynamic";

export default function PartnerPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/partner" />

      <main className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="border-b border-[#E2E8F0] pb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Homepage</span>
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#101827] sm:text-4xl">
              Become a Partner
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
              Partner with Pig Project Rwanda to scale rural livestock empowerment, support
              local cooperatives, and expand sustainable agricultural livelihoods.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B85400]">
                  <Building2 className="h-4 w-4" />
                  <span>Who Can Partner With Us</span>
                </div>
                <ul className="space-y-2.5 text-sm text-[#475569]">
                  {[
                    "International & local NGOs",
                    "Foundations & development grantmakers",
                    "Private companies & CSR initiatives",
                    "Churches & faith-based organizations",
                    "Community associations & agricultural groups",
                    "Individual philanthropists & sponsors",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B85400]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <h2 className="text-sm font-bold text-[#101827]">
                  Direct Partnership Desk
                </h2>
                <a
                  href="mailto:pigprojectfund@gmail.com"
                  className="flex items-center gap-2.5 text-xs font-medium text-[#475569] hover:text-[#101827]"
                >
                  <Mail className="h-4 w-4 text-[#B85400]" />
                  <span>pigprojectfund@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/250723729454"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-xs font-medium text-[#475569] hover:text-[#101827]"
                >
                  <MessageCircle className="h-4 w-4 text-[#B85400]" />
                  <span>WhatsApp: 0723 729 454</span>
                </a>
                <a
                  href="tel:+250781219911"
                  className="flex items-center gap-2.5 text-xs font-medium text-[#475569] hover:text-[#101827]"
                >
                  <Phone className="h-4 w-4 text-[#B85400]" />
                  <span>Tel: 0781 219 911</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#101827]">
                Submit a Partnership Inquiry
              </h2>
              <p className="mt-1 mb-6 text-sm text-[#475569]">
                Tell us about your organization and proposed area of collaboration.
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
