"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  PublicCooperativeSummary,
  PublicProjectAreaSummary,
} from "@/lib/public-portal-types";
import {
  RwandaImpactExplorer,
  type ImpactExplorerTab,
} from "@/components/public/RwandaImpactExplorer";

interface ImpactPageClientProps {
  cooperatives: PublicCooperativeSummary[];
  projectAreaSummaries: PublicProjectAreaSummary[];
  totalPigsDistributed: number;
  returnedPiglets: number;
  litterbornCount: number;
}

export default function ImpactPageClient({
  cooperatives,
  projectAreaSummaries,
  totalPigsDistributed,
  returnedPiglets,
  litterbornCount,
}: ImpactPageClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ImpactExplorerTab>("all");

  return (
    <RwandaImpactExplorer
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      cooperatives={cooperatives}
      projectAreaSummaries={projectAreaSummaries}
      totalPigsDistributed={totalPigsDistributed}
      returnedPiglets={returnedPiglets}
      litterbornCount={litterbornCount}
      onSelectCooperative={(coopId) => router.push(`/cooperatives/${coopId}`)}
      compactHeader
    />
  );
}
