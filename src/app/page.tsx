import { getPublicPortalData } from "@/lib/public-portal-data";
import { HomePageClient } from "./HomePageClient";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
  const data = await getPublicPortalData();

  return (
    <HomePageClient
      heroData={data.heroData}
      totalBeneficiaries={data.totalBeneficiaries}
      totalPigsDistributed={data.totalPigsDistributed}
      litterbornCount={data.litterbornCount}
      returnedPiglets={data.returnedPiglets}
      cooperatives={data.cooperatives}
      beneficiaries={data.beneficiaries}
      teamMembers={data.teamMembers}
      galleryItems={data.galleryItems}
      stories={data.stories}
      storagePhotos={data.storagePhotos}
      paymentInfo={data.paymentInfo}
      projectAreaSummaries={data.projectAreaSummaries}
    />
  );
}
