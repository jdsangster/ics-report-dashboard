"use client";

import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { CampaignPerformanceData } from "@/lib/types";
import { fmtNum, isLowVolume, LOW_VOLUME_CALLS, needsReview, STATUS_LABEL, STATUS_STYLE } from "@/lib/campaignUtils";
import CampaignCard, { TBODY_ROW, TD, TH, THEAD_ROW } from "./CampaignCard";

type Tab = "review" | "low";

export default function CampaignReviewCard({ report }: { report: CampaignPerformanceData }) {
  const [tab, setTab] = useState<Tab>("review");
  const order = useMemo(() => new Map(report.campaigns.map((c, i) => [c.campaign, i])), [report]);
  const review = useMemo(
    () =>
      report.cdrs
        .filter(needsReview)
        .sort((a, b) => a.status.localeCompare(b.status) || (order.get(a.campaign) ?? 0) - (order.get(b.campaign) ?? 0) || a.cdr.localeCompare(b.cdr)),
    [report, order]
  );
  const low = useMemo(() => report.cdrs.filter(isLowVolume).sort((a, b) => (a.totalCalls ?? 0) - (b.totalCalls ?? 0)), [report]);

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: "review", label: "To review", n: review.length },
    { id: "low", label: "Low volume", n: low.length },
  ];

  return (
    <CampaignCard
      icon={AlertTriangle}
      title={tab === "review" ? "To review: Salesforce vs BI" : "Low volume: talk to the CDRs"}
      subtitle={
        tab === "review"
          ? "Members with no calls, CDRs who called a campaign they aren't a member of, and campaigns that don't appear in BI."
          : `Under ${LOW_VOLUME_CALLS} calls in the campaign during the period. Their conversion % isn't representative.`
      }
      controls={
        <div className="flex gap-1 rounded-lg border border-border-subtle bg-background p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${tab === t.id ? "bg-accent/15 text-accent" : "text-muted hover:text-foreground"}`}
            >
              {t.label} ({t.n})
            </button>
          ))}
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>CDR</th>
              <th className={TH}>Campaign</th>
              <th className={`${TH} text-right`}>Calls</th>
              {tab === "low" && <th className={`${TH} text-right`}>Answered</th>}
              {tab === "low" && <th className={`${TH} text-right`}>ICs</th>}
              <th className={TH}>{tab === "review" ? "Issue" : "SF member"}</th>
            </tr>
          </thead>
          <tbody>
            {(tab === "review" ? review : low).map((r) => (
              <tr key={`${r.campaign}::${r.cdr}`} className={TBODY_ROW}>
                <td className={`${TD} font-medium text-foreground`}>{r.cdr}</td>
                <td className={`${TD} text-muted`}>{r.campaign}</td>
                <td className={`${TD} text-right text-foreground`}>{fmtNum(r.totalCalls)}</td>
                {tab === "low" && <td className={`${TD} text-right text-foreground`}>{fmtNum(r.answered)}</td>}
                {tab === "low" && <td className={`${TD} text-right text-foreground`}>{fmtNum(r.ics)}</td>}
                <td className={TD}>
                  {tab === "review" ? (
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                  ) : (
                    <span className="text-muted">{r.sfMember ? "Yes" : "No"}</span>
                  )}
                </td>
              </tr>
            ))}
            {(tab === "review" ? review : low).length === 0 && (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-muted">Nothing here.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </CampaignCard>
  );
}
