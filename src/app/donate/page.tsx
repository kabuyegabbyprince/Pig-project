import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, MessageCircle, Phone, Repeat } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import PublicInquiryForm from "@/components/public/public-inquiry-form";
import { getPublicWebsiteData } from "@/components/public/public-data";

export const dynamic = "force-dynamic";

export default async function DonatePage() {
  const data = await getPublicWebsiteData();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101827] antialiased">
      <PublicNavbar activePath="/donate" />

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
              Support Our Mission &mdash; Donate
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#475569]">
              Support vulnerable rural households with healthy starter pigs, veterinary care,
              and cooperative mentorship inside a self-sustaining revolving fund.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-[#243047] bg-[#101827] p-6 text-white">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF8A00]">
                  <Repeat className="h-4 w-4" />
                  <span>Why Contributions Multiply</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0]">
                  Every receiving family cares for their starter pig and passes two weaned
                  piglets onward to neighboring households, turning a single contribution into
                  lasting community livestock capital.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#243047] pt-4 text-xs">
                  <div>
                    <div className="text-[#CBD5E1]">Families Reached</div>
                    <div className="mt-0.5 text-xl font-bold tabular-nums text-white">
                      {data.stats.totalFamilies.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#CBD5E1]">Pigs Returned</div>
                    <div className="mt-0.5 text-xl font-bold tabular-nums text-[#FF8A00]">
                      {data.stats.totalPigsReturned.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 space-y-3">
                <h2 className="text-sm font-bold text-[#101827]">
                  What Donations Support
                </h2>
                {[
                  "Starter pig allocation for screened rural families",
                  "Preventive vaccinations, treatments, and vet field visits",
                  "Cooperative pig housing and nutrition starter kits",
                  "Revolving pass-on monitoring across local cells",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-[#475569]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85400]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <h2 className="text-sm font-bold text-[#101827]">
                  Direct Project Coordination Channels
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

            {/* Right Interactive Donation Inquiry */}
            <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#101827]">
                Coordinate Your Contribution
              </h2>
              <p className="mt-1 mb-6 text-sm text-[#475569]">
                Share how you would like to support Pig Project Rwanda and send your pledge
                directly to our leadership team to receive official transfer details and
                impact updates.
              </p>
              <PublicInquiryForm mode="donate" />
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
