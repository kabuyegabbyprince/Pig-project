import type { Metadata } from "next";
import PublicNavbar from "@/components/public/public-navbar";
import PublicFooter from "@/components/public/public-footer";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";
import sowPigletsImg from "@/assets/images/sow_piglets_rwanda_farm_1798062753465.jpg";

export const metadata: Metadata = {
  title: "About Us | Pig Project Rwanda",
  description:
    "Discover Pig Project Rwanda's vision, mission, and community-led revolving livestock model transforming families across Gasabo District and Rusororo Sector.",
};

const ABOUT_PHOTOS = [
  {
    src: "/assets/aistudio/LYNARTSTUDIO_28_52219388.jpg",
    alt: "Pig Project Rwanda cooperative families gathered together in Rusororo Sector",
    imgClass: "h-full w-full object-cover object-[50%_35%]",
  },
  {
    src: sowPigletsImg.src,
    alt: "Healthy mother pig (sow) with young piglets on a clean rural Rwandan farm",
    imgClass: "h-full w-full object-cover object-center",
  },
  {
    src: "/assets/aistudio/DONE._2_a7a4ec79.jpg",
    alt: "Tagged starter pigs prepared for cooperative distribution in Gasabo District",
    imgClass: "h-full w-full object-cover object-[50%_45%]",
  },
  {
    src: "/assets/aistudio/LYNARTSTUDIO_24_0b71f65e.jpg",
    alt: "Cooperative member engaged during a Pig Project Rwanda leadership and husbandry session",
    imgClass: "h-full w-full object-cover object-[50%_24%]",
  },
];

export default function AboutPage() {
  return (
    <div className="isoko-site isoko-page-white min-h-screen flex flex-col bg-white dark:bg-[#141917] text-black dark:text-white">
      <PublicNavbar activePath="/about" />

      <main className="flex-1 pt-[64px]">
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* LEFT SIDE: Clean Editorial Narrative (Our Vision, Our Mission, How We Started) */}
              <article className="lg:col-span-7 space-y-8 text-left">
                <section className="space-y-2.5">
                  <h1 className="font-isoko-display text-xl sm:text-2xl font-bold tracking-tight text-black dark:text-[#86EFAC]">
                    Our Vision
                  </h1>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.7] text-black dark:text-[#E5EAE7]">
                    We see a Rwanda where every rural household achieves lasting food security, financial dignity, and thriving community prosperity.
                  </p>
                </section>

                <section className="space-y-2.5">
                  <h2 className="font-isoko-display text-xl sm:text-2xl font-bold tracking-tight text-black dark:text-[#86EFAC]">
                    Our Mission
                  </h2>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.7] text-black dark:text-[#E5EAE7]">
                    Pig Project Rwanda builds self-sustaining village economies by equipping families and cooperatives with healthy starter pigs, qualified veterinary care, practical husbandry training, and a transparent revolving fund that turns one initial gift into generational growth across rural communities.
                  </p>
                </section>

                <section id="how-we-started" className="space-y-3.5">
                  <h2 className="font-isoko-display text-xl sm:text-2xl font-bold tracking-tight text-black dark:text-[#86EFAC]">
                    How We Started
                  </h2>

                  <div className="space-y-3.5 text-[14.5px] sm:text-[15px] leading-[1.72] text-black dark:text-[#E5EAE7]">
                    <p>
                      Pig Project Rwanda took root in Gasabo District, Rusororo Sector, from a clear observation shared by community leaders and local agricultural coordinators: rural families possessed strong determination to work, yet lacked reliable access to productive livestock capital that could generate steady household income year after year.
                    </p>
                    <p>
                      Rather than offering temporary relief that disappears after a single season, the founders designed a neighbor-to-neighbor revolving livestock model. Community committees in each cell partnered with veterinary officers and cooperative leaders to select committed households and guide them in preparing clean, well-ventilated, biosecure pigsties before any animal arrived.
                    </p>
                    <p>
                      Through practical workshops on animal nutrition, daily hygiene, disease prevention, and cooperative savings, each family became part of a trusted local network. Once shelters passed veterinary inspection, participating households received an ear-tagged, vaccinated starter pig along with ongoing clinical checkups and field mentorship.
                    </p>
                    <p>
                      At the heart of the model is the pass-on promise. After the starter sow gives birth and raises her first litter, the family returns two healthy, weaned piglets to the revolving fund while retaining full ownership of their original mother pig and the rest of her offspring. Those two piglets are immediately placed with two neighboring households who have completed the same preparation.
                    </p>
                    <p>
                      Beyond building household herds, cooperative families use rich organic manure from their pens to restore soil fertility and multiply harvests of beans, maize, and vegetables. Incomes earned from livestock and crops help cover school fees, health insurance, and long-term family savings without external dependency.
                    </p>
                    <p>
                      Today, Pig Project Rwanda coordinates multiple community cooperatives across Gasabo District using open digital records—connecting cooperative distributions, veterinary tracking, RWF impact simulation, and marketplace orders in one transparent system built to serve rural families and development partners for decades to come.
                    </p>
                  </div>
                </section>
              </article>

              {/* RIGHT SIDE: Vertical Stacked Rounded Field Photography Column Matched to Narrative Height */}
              <aside
                aria-label="Pig Project Rwanda community and farm photography"
                className="lg:col-span-5 flex flex-col gap-4"
              >
                {ABOUT_PHOTOS.map((photo) => (
                  <div
                    key={photo.src}
                    className="relative h-[220px] sm:h-[260px] lg:h-0 lg:min-h-[160px] lg:flex-1 overflow-hidden rounded-2xl border border-[#C7D4CC] dark:border-[#34403A] bg-[#ECEFEF] dark:bg-[#1D2421] shadow-sm"
                  >
                    <SafePublicImage
                      src={photo.src}
                      alt={photo.alt}
                      fallbackLabel={photo.alt}
                      className={`${photo.imgClass} lg:absolute lg:inset-0 transition-transform duration-700 hover:scale-[1.03]`}
                      fallbackClassName="h-full w-full border-0 rounded-none"
                    />
                  </div>
                ))}
              </aside>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
