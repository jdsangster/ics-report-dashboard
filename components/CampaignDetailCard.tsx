"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ListChecks } from "lucide-react";
import { CampaignPerformanceData } from "@/lib/types";
import { fmtNum, fmtPct, isLowVolume, STATUS_LABEL, STATUS_STYLE } from "@/lib/campaignUtils";
import CampaignCard, { TBODY_ROW, TD, TH, THEAD_ROW } from "./CampaignCard";
import { SourceBadge } from "./CampaignTable";

export default function CampaignDetailCard({ report }: { report: CampaignPerformanceData }) {
  const [campaign, setCampaign] = useState(report.campaigns[0]?.campaign ?? "");
  const current = report.campaigns.find((c) => c.campaign === campaign) ?? report.campaigns[0];
  const rows = useMemo(
    () =>
      report.cdrs
        .filter((r) => r.campaign === current.campaign)
        .sort((a, b) => (b.ics ?? -1) - (a.ics ?? -1) || (b.totalCalls ?? -1) - (a.totalCalls ?? -1) || a.cdr.localeCompare(b.cdr)),
    [report, current]
  );

  return (
    <CampaignCard
      icon={ListChecks}
      title="Detail by campaign"
      subtitle={
        <>
          Every Salesforce member and every CDR with calls in BI. “–” means no calls in BI for that campaign.{" "}
          <span className="inline-flex items-center gap-1.5">
            <SourceBadge source={current.source} /> {current.language}
          </span>
        </>
      }
      controls={
        <div className="relative">
          <select
            value={current.campaign}
            onChange={(e) => setCampaign(e.target.value)}
            aria-label="Campaign"
            className="max-w-xs appearance-none rounded-lg border border-border-subtle bg-background py-2 pl-3 pr-9 text-xs text-foreground focus:border-accent/50 focus:outline-none"
          >
            {report.campaigns.map((c) => (
              <option key={c.campaign} value={c.campaign}>{c.campaign}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>CDR</th>
              <th className={TH}>Team</th>
              <th className={TH}>SF member</th>
              <th className={`${TH} text-right`}>Calls</th>
              <th className={`${TH} text-right`}>Answered</th>
              <th className={`${TH} text-right`}>Answer rate</th>
              <th className={`${TH} text-right`}>Qualified</th>
              <th className={`${TH} text-right`}>ICs</th>
              <th className={`${TH} text-right`}>Conversion</th>
              <th className={`${TH} text-right`}>Conv. qualified</th>
              <th className={TH}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.cdr} className={TBODY_ROW}>
                <td className={`${TD} font-medium text-foreground`}>
                  {r.cdr}
                  {isLowVolume(r) && <span className="ml-2 text-[11px] font-normal text-danger">low volume</span>}
                </td>
                <td className={`${TD} text-muted`}>{r.team || "–"}</td>
                <td className={`${TD} text-muted`}>{r.sfMember ? "Yes" : "No"}</td>
                <td className={`${TD} text-right text-foreground`}>{fmtNum(r.totalCalls)}</td>
                <td className={`${TD} text-right text-foreground`}>{fmtNum(r.answered)}</td>
                <td className={`${TD} text-right text-muted`}>{fmtPct(r.answeredRatePct)}</td>
                <td className={`${TD} text-right text-foreground`}>{fmtNum(r.qualified)}</td>
                <td className={`${TD} text-right font-semibold text-foreground`}>{fmtNum(r.ics)}</td>
                <td className={`${TD} text-right text-accent`}>{fmtPct(r.convAnsweredPct)}</td>
                <td className={`${TD} text-right text-muted`}>{fmtPct(r.convQualifiedPct)}</td>
                <td className={TD}>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CampaignCard>
  );
}
