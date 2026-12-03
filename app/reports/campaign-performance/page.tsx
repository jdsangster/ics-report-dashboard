"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { CampaignPerformanceData } from "@/lib/types";
import { periodsNewestFirst } from "@/lib/campaignUtils";
import BrandLogo from "@/components/BrandLogo";
import CampaignSummaryCard from "@/components/CampaignSummaryCard";
import CampaignTable from "@/components/CampaignTable";
import CampaignRankingCard from "@/components/CampaignRankingCard";
import CampaignDetailCard from "@/components/CampaignDetailCard";
import CampaignReviewCard from "@/components/CampaignReviewCard";
import CampaignMethodCard from "@/components/CampaignMethodCard";

export default function CampaignPerformancePage() {
  const [reports, setReports] = useState<CampaignPerformanceData[]>([]);
  const [source, setSource] = useState<"mock" | "live" | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/reports?type=campaign-performance")
      .then((res) => res.json())
      .then((data: { source: "mock" | "live"; reports: CampaignPerformanceData[] }) => {
        if (cancelled) return;
        setReports(data.reports);
        setSource(data.source);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const periods = useMemo(() => periodsNewestFirst(reports), [reports]);

  if (loading) {
    return <div className="flex flex-1 items-center justify-center text-sm text-muted">Loading report data…</div>;
  }

  if (periods.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-sm text-muted">
        <p>No reports available yet.</p>
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
        >
          <ArrowLeft size={13} />
          Volver a Reports Hub
        </Link>
      </div>
    );
  }

  const report = periods[Math.min(selected, periods.length - 1)];

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-subtle bg-logo-bg">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <div className="h-8 w-px bg-border-subtle" />
            <div>
              <Link href="/" className="flex items-center gap-1 text-xs text-muted transition-colors hover:text-foreground">
                <ArrowLeft size={12} />
                Reports Hub
              </Link>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">Campaign Performance</h1>
              <p className="text-xs text-muted">BI call metrics by campaign and CDR, checked against Salesforce</p>
            </div>
          </div>
          <div className="relative">
            <select
              value={Math.min(selected, periods.length - 1)}
              onChange={(e) => setSelected(Number(e.target.value))}
              aria-label="Period"
              className="appearance-none rounded-lg border border-border-subtle bg-surface px-3 py-2 pr-8 text-xs font-medium text-foreground outline-none focus:border-accent"
            >
              {periods.map((p, i) => (
                <option key={p.id} value={i}>{p.metadata.periodLabel}</option>
              ))}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-6 py-8">
        <motion.div key={report.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">Campaign Performance · {report.metadata.periodLabel}</h2>
              <p className="text-xs text-muted">Calls, answered calls and booked ICs per campaign and CDR, and where Salesforce and BI disagree.</p>
            </div>
            {source === "mock" && (
              <span className="w-fit rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                Demo Mode / Portfolio Preview
              </span>
            )}
          </div>

          <CampaignSummaryCard report={report} />
          <CampaignTable report={report} />
          <CampaignRankingCard report={report} />
          <CampaignDetailCard key={`detail-${report.id}`} report={report} />
          <CampaignReviewCard report={report} />
          <CampaignMethodCard report={report} />
        </motion.div>
      </main>

      <footer className="border-t border-border-subtle px-6 py-4 text-center text-xs text-muted">
        Colombo&amp;Hurd · BI campaigns export + Salesforce campaign members → Claude → Reports Center
      </footer>
    </div>
  );
}
