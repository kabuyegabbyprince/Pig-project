import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";

export const metadata: Metadata = {
  title: "About Us | Pig Project Rwanda",
  description:
    "Learn who we are and how Pig Project Rwanda's community-led revolving livestock model strengthens families across Gasabo District and Rusororo Sector.",
};

export default function AboutPage() {
  return (
    <div className="isoko-site min-h-screen flex flex-col bg-[#0B121E] text-[#F5F7FB]">
      <PublicNavbar activePath="/about" />

      <main className="flex-1 pt-[64px]">
        {/* About Us — Picture on Left, Left-Aligned Paragraphs */}
        <section className="py-12 sm:py-16 border-b border-[#253752] bg-[#0B121E]">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                <div className="ppr-float-animation overflow-hidden rounded-2xl border border-[#253752] bg-[#101A2B] shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/aistudio/LYNARTSTUDIO_28_52219388.jpg"
                    alt="Pig Project Rwanda cooperative families gathered together in Rusororo Sector"
                    style={{ objectPosition: "50% 35%" }}
                    className="h-[380px] sm:h-[480px] lg:h-[580px] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <p className="text-left text-xs text-[#9BAAC0]">
                  Cooperative families and local leaders gathered in Rusororo Sector, Gasabo District, Rwanda.
                </p>
              </div>

              <div className="lg:col-span-7 text-left space-y-5">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#F68211]">
                  About Us
                </span>
                <h1 className="font-isoko-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] text-[#F5F7FB]">
                  Building Lasting{" "}
                  <span className="isoko-text-gradient">Family Dignity</span>{" "}
                  Through Community Pig Farming
                </h1>

                <div className="space-y-4 text-base leading-relaxed text-[#CFD9E8]">
                  <p>
                    Pig Project Rwanda is a community-driven livestock empowerment
                    initiative rooted in Gasabo District, Rusororo Sector, Rwanda.
                    We work side by side with rural households, village cooperatives,
                    cell leaders, and veterinary officers to turn a single healthy
                    starter pig into a permanent source of nutrition, organic
                    fertilizer, and steady household income.
                  </p>
                  <p>
                    Rather than offering one-time aid that fades away, we built our
                    mission around shared responsibility and neighbor-to-neighbor
                    solidarity. Every cooperative brings families together to learn
                    modern pig husbandry, protect animal health, manage savings
                    openly, and celebrate each milestone as one community.
                  </p>
                  <p>
                    Our digital registry records each cooperative cluster, starter
                    pig placement, veterinary inspection, and offspring return so
                    that community members, local leaders, and partners can all see
                    real progress clearly and transparently over time.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/partner"
                    prefetch={false}
                    className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] hover:bg-[#DC6E06] px-6 py-3 text-sm font-bold text-[#0B121E] transition-colors"
                  >
                    <span>Partner With Us</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/#cooperatives"
                    prefetch={false}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#253752] bg-[#101A2B] hover:border-[#F68211] px-6 py-3 text-sm font-semibold text-[#F5F7FB] transition-colors"
                  >
                    <span>Explore Cooperatives</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works — Picture on Left, Everything Written in Paragraph System */}
        <section
          id="how-it-works"
          className="py-12 sm:py-16 border-b border-[#253752] bg-[#081426]/45"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                <div className="ppr-float-animation overflow-hidden rounded-2xl border border-[#253752] bg-[#101A2B] shadow-2xl" style={{ animationDelay: "1.5s" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/aistudio/DONE._2_a7a4ec79.jpg"
                    alt="Tagged starter pigs prepared for cooperative distribution in Rwanda"
                    style={{ objectPosition: "50% 45%" }}
                    className="h-[380px] sm:h-[480px] lg:h-[620px] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <p className="text-left text-xs text-[#9BAAC0]">
                  Healthy, ear-tagged starter pigs prepared for cooperative handover.
                </p>
              </div>

              <div className="lg:col-span-7 text-left space-y-5">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#F68211]">
                  How It Works
                </span>
                <h2 className="font-isoko-display text-3xl sm:text-4xl font-bold leading-[1.15] text-[#F5F7FB]">
                  From One Starter Pig to a{" "}
                  <span className="isoko-text-gradient">Thriving Community</span>
                </h2>

                <div className="space-y-4 text-base leading-relaxed text-[#CFD9E8]">
                  <p>
                    The journey begins inside local cells across Rusororo Sector,
                    where community committees and cooperative leaders identify
                    committed households ready to raise livestock responsibly. Each
                    selected family joins a neighborhood cooperative so that every
                    member benefits from group encouragement, shared knowledge, and
                    trusted local accountability.
                  </p>
                  <p>
                    Before any animal is handed over, participating households
                    prepare a clean, well-ventilated, and biosecure pigsty. A
                    qualified field veterinarian inspects the shelter to confirm
                    proper drainage, feeding space, and disease prevention measures,
                    while cooperative training sessions equip every family with
                    practical skills in balanced nutrition, daily hygiene, and
                    responsive animal care.
                  </p>
                  <p>
                    Once the shelter is approved and training is complete, each
                    household receives one vaccinated, ear-tagged starter pig.
                    Throughout the months that follow, sector animal health officers
                    and cell coordinators conduct scheduled checkups, update the
                    cooperative records, and guide families through breeding and
                    farrowing so that both mothers and piglets stay strong and
                    healthy.
                  </p>
                  <p>
                    When the starter pig gives birth and its first litter matures,
                    the family honors the revolving pass-on commitment by returning
                    two healthy piglets to the cooperative. Those returned piglets
                    are immediately placed with two neighboring families who have
                    completed the very same preparation, turning every single gift
                    into a self-multiplying cycle that grows generation after
                    generation.
                  </p>
                  <p>
                    Beyond growing the herd, every household keeps the remaining
                    offspring to strengthen family food security, pay school fees,
                    and build savings, while collecting rich organic manure that
                    improves soil fertility and boosts harvests of beans, maize, and
                    vegetables. In this way, one starter pig uplifts an entire
                    neighborhood permanently.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Community Fellowship & Transparency — Picture on Left, Paragraph System */}
        <section className="py-12 sm:py-16 bg-[#0B121E]">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                <div className="ppr-float-animation overflow-hidden rounded-2xl border border-[#253752] bg-[#101A2B] shadow-2xl" style={{ animationDelay: "3s" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/aistudio/LYNARTSTUDIO._8_a86930a1.jpg"
                    alt="Community members sharing fellowship during a Pig Project Rwanda meeting"
                    style={{ objectPosition: "50% 35%" }}
                    className="h-[360px] sm:h-[440px] lg:h-[520px] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <p className="text-left text-xs text-[#9BAAC0]">
                  Regular cooperative gatherings strengthen trust and shared progress across every cell.
                </p>
              </div>

              <div className="lg:col-span-7 text-left space-y-5">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#F68211]">
                  Stewardship &amp; Accountability
                </span>
                <h2 className="font-isoko-display text-3xl sm:text-4xl font-bold leading-[1.15] text-[#F5F7FB]">
                  Guided by Local Leadership and{" "}
                  <span className="isoko-text-gradient">Open Records</span>
                </h2>

                <div className="space-y-4 text-base leading-relaxed text-[#CFD9E8]">
                  <p>
                    Every cooperative governs itself through elected leaders
                    representing each cell, working closely with our program
                    coordinators and veterinary team. Regular community meetings
                    create space to review animal growth, resolve challenges early,
                    coordinate feed supplies, and plan upcoming piglet handovers
                    fairly so that every deserving family gets its turn.
                  </p>
                  <p>
                    We believe transparency builds lasting confidence between
                    families, community leaders, and supporters. Every pig placement,
                    health update, and offspring return is logged carefully in our
                    operations platform so that the impact of each partnership is
                    easy to verify and built to serve Rwanda for decades to come.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/gallery"
                    prefetch={false}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#253752] bg-[#101A2B] hover:border-[#F68211] px-6 py-3 text-sm font-semibold text-[#F5F7FB] transition-colors"
                  >
                    <span>View Field Gallery</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/#home"
                    prefetch={false}
                    className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-[#FFB347] hover:text-[#F68211] transition-colors"
                  >
                    <span>Back to Home</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
