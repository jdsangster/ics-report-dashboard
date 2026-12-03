"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronDown, Search } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { bestResponseTimesData as report } from "@/lib/bestResponseTimesData";

const fmtNum = (value: number) => value.toLocaleString("en-US");
const fmtPct = (value: number | null) => typeof value === "number" ? `${value.toFixed(1)}%` : "–";

const tierLabel = (tier: string) => tier === "Strong" ? "High volume" : tier === "Moderate" ? "Moderate volume" : "Low volume";

export default function BestResponseTimesPage() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const campaigns = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return report.campaignsData.filter((campaign) => !q || campaign.name.toLocaleLowerCase().includes(q));
  }, [query]);

  const toggleCampaign = (name: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleVisible = () => {
    setExpanded((current) => {
      const allOpen = campaigns.length > 0 && campaigns.every((campaign) => current.has(campaign.name));
      if (allOpen) return new Set([...current].filter((name) => !campaigns.some((campaign) => campaign.name === name)));
      return new Set([...current, ...campaigns.map((campaign) => campaign.name)]);
    });
  };

  const allVisibleOpen = campaigns.length > 0 && campaigns.every((campaign) => expanded.has(campaign.name));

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
              <h1 className="text-lg font-semibold tracking-tight text-foreground">Best Response Times</h1>
              <p className="text-xs text-muted">Human pickup rates by campaign and two-hour window</p>
            </div>
          </div>
          <span className="w-fit rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-medium text-foreground">
            {report.periodLabel}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-6 py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">Best Response Times · {report.periodLabel}</h2>
              <p className="text-xs text-muted">Recommended two-hour calling windows for each campaign, ranked by human pickup rate.</p>
            </div>
            <span className="w-fit rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              {report.totals.campaigns} campaigns
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="DIAL ATTEMPTS" value={fmtNum(report.totals.attempts)} />
            <SummaryCard label="HUMAN PICKUPS" value={fmtNum(report.totals.humanPickups)} />
            <SummaryCard label="OVERALL PICKUP RATE" value={fmtPct(report.totals.responseRatePct)} accent />
            <SummaryCard label="BEST OVERALL WINDOW" value={report.bestOverallWindow.label} detail={`${fmtPct(report.bestOverallWindow.responseRatePct)} · ${fmtNum(report.bestOverallWindow.humanPickups)} / ${fmtNum(report.bestOverallWindow.attempts)}`} accent />
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface/60 p-5">
            <h3 className="text-sm font-semibold text-foreground">How to read this report</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              A response is counted only when the dialer records <span className="font-medium text-foreground">Human Pickup</span>. The rate is human pickups divided by dial attempts for each two-hour window. “Connected” also includes machine and unclassified pickups, so it is not used as the response measure. Recommendations use windows with at least {report.minimumAttemptsForRecommendation} attempts when available; smaller samples are marked as limited.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted">Times are shown as recorded in the export; its time zone is not specified. {fmtNum(report.totals.attempts)} attempts across {report.totals.dateStart}–{report.totals.dateEnd}.</p>
          </div>

          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">Recommended time by campaign</h3>
                <p className="text-xs text-muted">Expand a campaign to compare all two-hour windows and sample sizes.</p>
              </div>
              <button onClick={toggleVisible} className="w-fit rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/50">
                {allVisibleOpen ? "Collapse visible campaigns" : "Expand visible campaigns"}
              </button>
            </div>

            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search campaigns"
                aria-label="Search campaigns"
                className="w-full rounded-lg border border-border-subtle bg-surface px-9 py-2.5 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
              />
            </div>

            <div className="space-y-3">
              {campaigns.map((campaign, index) => {
                const isOpen = expanded.has(campaign.name);
                const campaignId = `campaign-${campaign.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
                return (
                  <motion.div key={campaign.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, delay: Math.min(index * 0.02, 0.18) }} className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
                    <button onClick={() => toggleCampaign(campaign.name)} aria-expanded={isOpen} aria-controls={campaignId} className="flex w-full flex-col gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-elevated/50 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-foreground">{campaign.name}</p>
                        <p className="mt-1 text-xs text-muted">{fmtNum(campaign.humanPickups)} human pickups / {fmtNum(campaign.attempts)} attempts · overall {fmtPct(campaign.responseRatePct)}</p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                        {campaign.bestWindow ? (
                          <>
                            <span className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">{campaign.bestWindow.humanPickups > 0 ? campaign.bestWindow.label : "No confirmed response"}</span>
                            <span className="text-sm font-semibold text-foreground">{fmtPct(campaign.bestWindow.responseRatePct)}</span>
                            <span className={`rounded-full border px-2 py-1 text-[10px] font-medium ${campaign.sampleTier === "Strong" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : campaign.sampleTier === "Moderate" ? "border-gold/30 bg-gold/10 text-gold" : "border-border-subtle bg-surface-elevated text-muted"}`}>
                              {tierLabel(campaign.sampleTier)}
                            </span>
                          </>
                        ) : <span className="text-xs text-muted">No valid time records</span>}
                        <ChevronDown size={15} className={`ml-1 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {isOpen && (
                      <div id={campaignId} className="border-t border-border-subtle px-4 py-4">
                        {campaign.bestWindow && (
                          <p className="mb-3 text-xs text-muted">
                            {campaign.bestWindow.humanPickups > 0 ? (
                              <>Recommended: <span className="font-semibold text-foreground">{campaign.bestWindow.label}</span> · {fmtPct(campaign.bestWindow.responseRatePct)} human pickup rate ({fmtNum(campaign.bestWindow.humanPickups)} / {fmtNum(campaign.bestWindow.attempts)} attempts).</>
                            ) : (
                              <>No confirmed human pickups were recorded for this campaign during the period, so no response window can be recommended.</>
                            )}
                          </p>
                        )}
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[620px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-border-subtle text-[10px] uppercase tracking-wide text-muted">
                                <th className="px-3 py-2 font-medium">Time window</th>
                                <th className="px-3 py-2 text-right font-medium">Attempts</th>
                                <th className="px-3 py-2 text-right font-medium">Human pickups</th>
                                <th className="px-3 py-2 text-right font-medium">Pickup rate</th>
                                <th className="px-3 py-2 text-right font-medium">Sample</th>
                              </tr>
                            </thead>
                            <tbody>
                              {campaign.windows.filter((window) => window.attempts > 0).map((window) => {
                                const isBest = campaign.bestWindow?.startHour === window.startHour;
                                const tier = window.attempts >= 300 ? "Strong" : window.attempts >= 100 ? "Moderate" : "Limited";
                                return (
                                  <tr key={window.startHour} className={`border-b border-border-subtle/60 last:border-0 ${isBest ? "bg-accent/5" : ""}`}>
                                    <td className="px-3 py-2.5 font-medium text-foreground">{window.label}{isBest && <span className="ml-2 text-[10px] text-accent">{campaign.bestWindow?.humanPickups ? "Recommended" : "Highest observed"}</span>}</td>
                                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(window.attempts)}</td>
                                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(window.humanPickups)}</td>
                                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-foreground">{fmtPct(window.responseRatePct)}</td>
                                    <td className="px-3 py-2.5 text-right text-muted">{tierLabel(tier)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
              {campaigns.length === 0 && <p className="rounded-xl border border-border-subtle bg-surface p-6 text-center text-sm text-muted">No campaigns match that search.</p>}
            </div>
          </section>
        </motion.div>
      </main>

      <footer className="border-t border-border-subtle px-6 py-4 text-center text-xs text-muted">
        Colombo&amp;Hurd · Sales Dialer campaign call log · Human Pickup ÷ dial attempts
      </footer>
    </div>
  );
}

function SummaryCard({ label, value, detail, accent = false }: { label: string; value: string; detail?: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${accent ? "text-accent" : "text-foreground"}`}>{value}</p>
      {detail && <p className="mt-1 text-[11px] text-muted">{detail}</p>}
    </div>
  );
}
