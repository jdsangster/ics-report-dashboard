"use client";

import { motion } from "framer-motion";
import { CampaignPerformanceData } from "@/lib/types";
import { conversionRanking, fmtNum, headline, LOW_VOLUME_CALLS } from "@/lib/campaignUtils";

export default function CampaignSummaryCard({ report }: { report: CampaignPerformanceData }) {
  const h = headline(report);
  const top = conversionRanking(report)[0];
  const items = [
    { label: "Salesforce campaigns with BI data", value: `${h.campaignsSfWithBi} of ${h.campaignsSf}`, tone: "text-foreground" },
    { label: "ICs booked (Salesforce campaigns)", value: fmtNum(h.icsSf), tone: "text-accent", hint: `${fmtNum(h.icsAll)} across all campaigns` },
    { label: "CDRs converting (≥1 IC)", value: h.cdrsConvertingSf, tone: "text-success", hint: "In Salesforce campaigns" },
    { label: "Cases to review", value: h.toReview, tone: "text-gold", hint: "Salesforce vs BI mismatches" },
    { label: `Low volume (<${LOW_VOLUME_CALLS} calls)`, value: h.lowVolume, tone: "text-danger", hint: "CDR × campaign rows" },
  ];

  return (
    <div className="space-y-4">
      {top && (
        <p className="text-sm text-foreground">
          Best conversion among CDRs with enough volume: <b>{top.cdr}</b> in <b>{top.campaign}</b>, with{" "}
          <b className="text-accent">{top.convAnsweredPct?.toFixed(1)}%</b> of answered calls turned into a booked IC ({top.ics} of{" "}
          {top.answered}).
        </p>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="rounded-xl border border-border-subtle bg-surface p-5"
          >
            <p className={`text-3xl font-semibold ${item.tone}`}>{item.value}</p>
            <p className="mt-1 text-xs text-muted">{item.label}</p>
            {item.hint && <p className="mt-0.5 text-[11px] text-muted/80">{item.hint}</p>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
