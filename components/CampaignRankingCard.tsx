"use client";

import { useMemo, useState } from "react";
import { Trophy } from "lucide-react";
import { CampaignPerformanceData } from "@/lib/types";
import { conversionRanking, LOW_VOLUME_CALLS, shortCampaign } from "@/lib/campaignUtils";
import CampaignCard from "./CampaignCard";

const VISIBLE_COUNT = 12;

export default function CampaignRankingCard({ report }: { report: CampaignPerformanceData }) {
  const [expanded, setExpanded] = useState(false);
  const biOnly = useMemo(() => new Set(report.campaigns.filter((c) => c.source === "BI only").map((c) => c.campaign)), [report]);
  const rows = useMemo(() => conversionRanking(report), [report]);
  const max = Math.max(50, ...rows.map((r) => r.convAnsweredPct as number));
  const visible = expanded ? rows : rows.slice(0, VISIBLE_COUNT);

  return (
    <CampaignCard
      icon={Trophy}
      title="Conversion by CDR and campaign"
      subtitle={`CDRs with ${LOW_VOLUME_CALLS}+ calls and at least one answered call in the campaign. A CDR shows once per campaign they work. Grey bars: campaigns that only exist in BI.`}
    >
      <div className="space-y-2 px-5 py-4">
        {rows.length === 0 && <p className="py-6 text-center text-xs text-muted">No CDR reached the volume threshold.</p>}
        {visible.map((r, i) => {
          const pct = r.convAnsweredPct as number;
          return (
            <div key={`${r.campaign}::${r.cdr}`} className="grid grid-cols-[minmax(0,14rem)_1fr] items-center gap-3 sm:grid-cols-[minmax(0,20rem)_1fr]">
              <div className="min-w-0 text-xs">
                <span className="mr-1.5 text-muted">{i + 1}.</span>
                <span className="font-medium text-foreground">{r.cdr}</span>
                <span className="block truncate text-muted" title={r.campaign}>{shortCampaign(r.campaign)}</span>
              </div>
              <div className="flex items-center gap-2" title={`${r.ics} ICs of ${r.answered} answered = ${pct.toFixed(1)}%`}>
                <div className="h-4 flex-1 rounded bg-surface-elevated">
                  <div
                    className={`h-4 rounded ${biOnly.has(r.campaign) ? "bg-muted/40" : "bg-accent"}`}
                    style={{ width: `${Math.max(1, (pct / max) * 100)}%` }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right text-xs text-foreground">
                  {pct.toFixed(1)}% <span className="text-muted">({r.ics}/{r.answered})</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
      {rows.length > VISIBLE_COUNT && (
        <div className="border-t border-border-subtle px-5 py-3 text-center">
          <button onClick={() => setExpanded((v) => !v)} className="text-xs font-medium text-accent hover:underline">
            {expanded ? "Show less" : `Show all ${rows.length}`}
          </button>
        </div>
      )}
    </CampaignCard>
  );
}
