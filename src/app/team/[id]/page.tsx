import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail, Phone } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function TeamMemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await prisma.teamMember.findFirst({
    where: { id, isPublished: true },
  });

  if (!member) {
    return (
      <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
        <PublicNavbar activePath="/team" />
        <main className="mx-auto max-w-3xl px-4 pt-32 pb-20 text-center isoko-page-enter">
          <h1 className="font-isoko-display text-3xl font-bold text-[#F5F7FB]">Partner not found</h1>
          <p className="mt-4 text-sm text-[#9BAAC0]">
            This partner profile is not available or has not been published yet.
          </p>
          <Link
            href="/team"
            prefetch={false}
            className="isoko-hover-glow mt-6 inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-6 py-3 text-xs sm:text-sm font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Partners</span>
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/team" />

      <section className="relative overflow-hidden border-b border-[#253752] bg-[#081426]/45 pt-16 pb-12 sm:pt-20 sm:pb-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#F68211]/18 blur-3xl animate-isoko-float-soft"
        />
        <div className="app-container relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <Link
            href="/team"
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFB347] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Partners</span>
          </Link>
          <h1 className="font-isoko-display mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl break-words text-balance">
            {member.fullName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-semibold text-[#FFB347]">{member.role}</span>
            {member.specialization && (
              <>
                <span aria-hidden="true" className="text-[#6B7D96]">
                  ·
                </span>
                <span className="text-[#cbd5e1]">{member.specialization}</span>
              </>
            )}
          </div>
        </div>
      </section>

      <main className="app-container mx-auto max-w-6xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B] shadow-2xl">
          <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] lg:p-10">
            <div>
              <div className="aspect-square w-full max-w-[280px] overflow-hidden rounded-xl border border-[#253752] bg-[#162338]">
                <SafePublicImage
                  src={member.photoUrl}
                  alt={member.fullName}
                  fallbackLabel={member.fullName}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0 space-y-6">
              {member.bio && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#FFB347]">
                    About Partner
                  </h2>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#CFD9E8]">
                    {member.bio}
                  </p>
                </div>
              )}

              {member.responsibilities && (
                <div className="border-t border-[#253752] pt-5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#FFB347]">
                    Partnership Scope
                  </h2>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#CFD9E8]">
                    {member.responsibilities}
                  </p>
                </div>
              )}

              {(member.showEmailPublic && member.email) ||
              (member.showPhonePublic && member.phone) ||
              (member.showLinkedinPublic && member.linkedinUrl) ? (
                <div className="grid gap-3 border-t border-[#253752] pt-5 text-sm text-[#F5F7FB] sm:grid-cols-2">
                  {member.showEmailPublic && member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="isoko-hover-lift inline-flex min-w-0 items-center gap-2.5 rounded-xl border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#F68211]" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  )}
                  {member.showPhonePublic && member.phone && (
                    <a
                      href={`tel:${member.phone}`}
                      className="isoko-hover-lift inline-flex items-center gap-2.5 rounded-xl border border-[#253752] bg-[#0B121E] px-3.5 py-2.5"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#F68211]" />
                      <span>{member.phone}</span>
                    </a>
                  )}
                  {member.showLinkedinPublic && member.linkedinUrl && (
                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="isoko-hover-lift inline-flex items-center gap-2.5 rounded-xl border border-[#253752] bg-[#0B121E] px-3.5 py-2.5"
                    >
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FFB347]" />
                      <span>LinkedIn Profile</span>
                    </a>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}