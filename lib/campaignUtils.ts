import { CampaignCdrRow, CampaignCdrStatus, CampaignPerformanceData } from "./types";

/** Under this many calls in a campaign, a CDR's conversion % isn't representative. */
export const LOW_VOLUME_CALLS = 50;

export const STATUS_LABEL: Record<CampaignCdrStatus, string> = {
  ok: "OK",
  called_not_member: "Called but not a Salesforce member",
  member_no_calls: "Salesforce member with no calls in BI",
  campaign_not_in_bi: "Campaign not in BI",
  bi_only: "Campaign only in BI",
};

export const STATUS_STYLE: Record<CampaignCdrStatus, string> = {
  ok: "border-success/30 bg-success/10 text-success",
  called_not_member: "border-gold/30 bg-gold/10 text-gold",
  member_no_calls: "border-gold/30 bg-gold/10 text-gold",
  campaign_not_in_bi: "border-danger/30 bg-danger/10 text-danger",
  bi_only: "border-border-subtle bg-surface-elevated text-muted",
};

/** Rows that need someone to check Salesforce vs BI. */
export const needsReview = (r: CampaignCdrRow) =>
  r.status === "called_not_member" || r.status === "member_no_calls" || r.status === "campaign_not_in_bi";

export const hasCalls = (r: CampaignCdrRow) => typeof r.totalCalls === "number";

export const isLowVolume = (r: CampaignCdrRow) => hasCalls(r) && (r.totalCalls as number) < LOW_VOLUME_CALLS;

export const fmtNum = (v: number | null | undefined) => (typeof v === "number" ? v.toLocaleString("en-US") : "–");
export const fmtPct = (v: number | null | undefined) => (typeof v === "number" ? `${v.toFixed(1)}%` : "–");

/** "Lead Stage: No Answer | EB2 | ENG" → "No Answer | ENG" */
export const shortCampaign = (c: string) =>
  c.replace("Opportunity Stage: ", "").replace("Lead Stage: ", "").replace(" | EB2", "");

/** One report per period; a republish of the same period replaces the older one. Newest period first. */
export function periodsNewestFirst(reports: CampaignPerformanceData[]): CampaignPerformanceData[] {
  const byPeriod = new Map<string, CampaignPerformanceData>();
  for (const r of reports) {
    const key = r.metadata.periodStart && r.metadata.periodEnd ? `${r.metadata.periodStart}_${r.metadata.periodEnd}` : r.metadata.periodLabel;
    const prev = byPeriod.get(key);
    if (!prev || (r.createdAt ?? "") >= (prev.createdAt ?? "")) byPeriod.set(key, r);
  }
  return Array.from(byPeriod.values()).sort((a, b) =>
    (b.metadata.periodEnd ?? b.createdAt ?? "").localeCompare(a.metadata.periodEnd ?? a.createdAt ?? "")
  );
}

/** CDRs with enough volume and at least one answered call, best conversion first. */
export function conversionRanking(report: CampaignPerformanceData) {
  return report.cdrs
    .filter((r) => hasCalls(r) && !isLowVolume(r) && (r.answered ?? 0) > 0 && typeof r.convAnsweredPct === "number")
    .sort((a, b) => (b.convAnsweredPct as number) - (a.convAnsweredPct as number) || (b.ics ?? 0) - (a.ics ?? 0));
}

export function headline(report: CampaignPerformanceData) {
  const sf = report.campaigns.filter((c) => c.source !== "BI only");
  const sfNames = new Set(sf.map((c) => c.campaign));
  return {
    campaignsSf: sf.length,
    campaignsSfWithBi: sf.filter((c) => c.source === "Salesforce + BI").length,
    icsSf: sf.reduce((s, c) => s + (c.ics ?? 0), 0),
    icsAll: report.campaigns.reduce((s, c) => s + (c.ics ?? 0), 0),
    cdrsConvertingSf: new Set(report.cdrs.filter((r) => sfNames.has(r.campaign) && (r.ics ?? 0) > 0).map((r) => r.cdr)).size,
    toReview: report.cdrs.filter(needsReview).length,
    lowVolume: report.cdrs.filter(isLowVolume).length,
  };
}
