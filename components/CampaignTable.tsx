"use client";

import { Megaphone } from "lucide-react";
import { CampaignPerformanceData, CampaignSource } from "@/lib/types";
import { fmtNum, fmtPct } from "@/lib/campaignUtils";
import CampaignCard, { TBODY_ROW, TD, TH, THEAD_ROW } from "./CampaignCard";

const SOURCE_STYLE: Record<CampaignSource, string> = {
  "Salesforce + BI": "border-success/30 bg-success/10 text-success",
  "Salesforce only": "border-danger/30 bg-danger/10 text-danger",
  "BI only": "border-border-subtle bg-surface-elevated text-muted",
};

export function SourceBadge({ source }: { source: CampaignSource }) {
  return <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${SOURCE_STYLE[source]}`}>{source}</span>;
}

export default function CampaignTable({ report }: { report: CampaignPerformanceData }) {
  return (
    <CampaignCard
      icon={Megaphone}
      title="Summary by campaign"
      subtitle="Conversion = booked ICs ÷ answered calls. Totals come from BI. “Salesforce only” campaigns don't appear in BI and are pending confirmation."
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Campaign</th>
              <th className={TH}>Source</th>
              <th className={`${TH} text-right`}>SF members</th>
              <th className={`${TH} text-right`}>CDRs calling</th>
              <th className={`${TH} text-right`}>CDRs with IC</th>
              <th className={`${TH} text-right`}>Calls</th>
              <th className={`${TH} text-right`}>Answered</th>
              <th className={`${TH} text-right`}>ICs</th>
              <th className={`${TH} text-right`}>Conversion</th>
            </tr>
          </thead>
          <tbody>
            {report.campaigns.map((c) => (
              <tr key={c.campaign} className={TBODY_ROW}>
                <td className={`${TD} font-medium text-foreground`}>
                  {c.campaign}
                  <span className="ml-2 text-xs font-normal text-muted">{c.language}</span>
                </td>
                <td className={TD}><SourceBadge source={c.source} /></td>
                <td className={`${TD} text-right text-muted`}>{c.sfMembers}</td>
                <td className={`${TD} text-right text-muted`}>{c.cdrsWithCalls}</td>
                <td className={`${TD} text-right text-muted`}>{c.cdrsConverting}</td>
                <td className={`${TD} text-right text-foreground`}>{fmtNum(c.totalCalls)}</td>
                <td className={`${TD} text-right text-foreground`}>{fmtNum(c.answered)}</td>
                <td className={`${TD} text-right font-semibold text-foreground`}>{fmtNum(c.ics)}</td>
                <td className={`${TD} text-right text-accent`}>{fmtPct(c.convAnsweredPct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CampaignCard>
  );
}
