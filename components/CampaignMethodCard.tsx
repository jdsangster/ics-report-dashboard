"use client";

import { Info } from "lucide-react";
import { CampaignPerformanceData } from "@/lib/types";
import { LOW_VOLUME_CALLS } from "@/lib/campaignUtils";
import CampaignCard from "./CampaignCard";

export default function CampaignMethodCard({ report }: { report: CampaignPerformanceData }) {
  const items = [
    <><b>Conversion</b>: booked ICs (ICS code) ÷ answered calls. <b>Conv. qualified</b>: ICs ÷ qualified PCs.</>,
    <><b>Answer rate</b>: answered calls ÷ the CDR&apos;s total calls in the campaign.</>,
    <><b>Low volume</b>: under {LOW_VOLUME_CALLS} calls by the CDR in the campaign during the period; those CDRs are left out of the ranking.</>,
    <>Campaign totals come from BI, which counts unique and answered calls without duplicates, so they can differ slightly from the sum of the CDRs.</>,
    <>“Answered” and “ICS” come from the disposition codes the CDRs log, not from the technical call status.</>,
    <>If a CDR shows under two teams in the same campaign in BI, their calls are added together.</>,
    ...(report.notes ?? []).map((n) => <>{n}</>),
  ];
  return (
    <CampaignCard icon={Info} title="Definitions and sources">
      <ul className="list-disc space-y-1.5 px-5 py-4 pl-9 text-xs text-muted">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </CampaignCard>
  );
}
