import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  let members: Awaited<ReturnType<typeof prisma.teamMember.findMany>> = [];
  try {
    members = await prisma.teamMember.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    });
  } catch (error) {
    console.error("Failed to load team members:", error);
  }

  return (
    <div className="isoko-site min-h-screen bg-[#0B121E] text-[#F5F7FB] antialiased">
      <PublicNavbar activePath="/team" />

      <section className="relative overflow-hidden border-b border-[#253752] bg-[#081426]/45 pt-16 pb-14 sm:pt-20 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#F68211]/18 blur-3xl animate-isoko-float-soft"
        />
        <div className="app-container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 isoko-page-enter">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB347]">
              Trusted Collaboration
            </p>
            <h1 className="font-isoko-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl text-balance">
              Partners behind <span className="isoko-text-gradient">the project</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#9BAAC0] sm:text-base">
              Collaborating together on sustainable livestock empowerment, veterinary health, and
              community revolving funds across Rwanda.
            </p>
            {members.length > 0 && (
              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#9BAAC0]">
                <span className="tabular-nums text-[#FFB347] font-bold">{members.length}</span>
                <span>{members.length === 1 ? "partner" : "partners"}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <main className="app-container mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
        {members.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#253752] bg-[#101A2B] p-12 text-center text-[#9BAAC0]">
            <p className="text-sm font-medium">
              Partner profiles are currently being synchronized. Please check back shortly.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <article
                key={member.id}
                className="isoko-hover-lift group flex flex-col overflow-hidden rounded-xl border border-[#253752] bg-[#101A2B]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#162338]">
                  <SafePublicImage
                    src={member.photoUrl}
                    alt={member.fullName}
                    fallbackLabel={member.fullName}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101A2B]/80 via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">
                  <div className="space-y-2.5">
                    <div>
                      <h2 className="font-isoko-display text-xl font-bold text-[#F5F7FB] group-hover:text-[#F68211] transition-colors">{member.fullName}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-semibold text-[#FFB347]">{member.role}</span>
                        {member.specialization && (
                          <>
                            <span aria-hidden="true" className="text-[#525252]">
                              ·
                            </span>
                            <span className="text-[#9BAAC0]">{member.specialization}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {member.bio ? (
                      <p className="text-sm leading-relaxed text-[#9BAAC0] line-clamp-3">
                        {member.bio}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#253752] pt-3">
                    <div className="flex flex-wrap gap-3 text-xs text-[#9BAAC0]">
                      {member.showEmailPublic && member.email ? (
                        <a
                          href={`mailto:${member.email}`}
                          className="hover:text-[#FFB347] transition-colors"
                        >
                          Email
                        </a>
                      ) : null}
                      {member.showPhonePublic && member.phone ? (
                        <a
                          href={`tel:${member.phone}`}
                          className="hover:text-[#FFB347] transition-colors"
                        >
                          Call
                        </a>
                      ) : null}
                      {member.showLinkedinPublic && member.linkedinUrl ? (
                        <a
                          href={member.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-[#FFB347] transition-colors"
                        >
                          LinkedIn
                        </a>
                      ) : null}
                    </div>

                    <Link
                      href={`/team/${member.id}`}
                      prefetch={false}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F68211] hover:text-[#FFB347] transition-colors whitespace-nowrap"
                    >
                      <span>View Partner</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            href="/"
            prefetch={false}
            className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-6 py-3 text-xs sm:text-sm font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all shadow-lg shadow-[#F68211]/25 whitespace-nowrap"
          >
            <span>Back to Home</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
