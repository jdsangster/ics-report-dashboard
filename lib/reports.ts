import { getSupabaseServerClient, REPORTS_TABLE } from "./supabaseClient";
import { turnoverPeriodLabel } from "./turnoverMerge";
import {
  CaseReviewPayload,
  AttendancePayload,
  CampaignPerformancePayload,
  ConversionTrackerPayload,
  CSSPayload,
  ICSInconsistencyPayload,
  ICSRatioPayload,
  ReportPayload,
  ScorecardPayload,
  SFWeeklyPayload,
  TotalCallsPayload,
  TurnoverPayload,
  WeekendPayload,
} from "./types";

export type ReportTypeSlug =
  | "ics"
  | "total-calls"
  | "weekend-report"
  | "cl-case-review"
  | "sf-weekly"
  | "ic-show-up-rate"
  | "ic-inconsistency"
  | "operational-complaints"
  | "conversion-tracker"
  | "cdr-turnover"
  | "cdr-scorecard"
  | "cdr-attendance"
  | "campaign-performance";

export const REPORT_TYPE_SLUGS: ReportTypeSlug[] = [
  "ics",
  "total-calls",
  "weekend-report",
  "cl-case-review",
  "sf-weekly",
  "ic-show-up-rate",
  "ic-inconsistency",
  "operational-complaints",
  "conversion-tracker",
  "cdr-turnover",
  "cdr-scorecard",
  "cdr-attendance",
  "campaign-performance",
];

type AnyReportPayload =
  | ReportPayload
  | TotalCallsPayload
  | WeekendPayload
  | CaseReviewPayload
  | SFWeeklyPayload
  | ICSRatioPayload
  | ICSInconsistencyPayload
  | CSSPayload
  | ConversionTrackerPayload
  | TurnoverPayload
  | ScorecardPayload
  | AttendancePayload
  | CampaignPerformancePayload;

export function isValidReportPayload(body: unknown): body is ReportPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.metadata === "object" &&
    b.metadata !== null &&
    typeof (b.metadata as Record<string, unknown>).cadence === "string" &&
    typeof (b.metadata as Record<string, unknown>).periodLabel === "string" &&
    typeof b.summary === "object" &&
    Array.isArray(b.comparisonTable) &&
    Array.isArray(b.teamTotals) &&
    Array.isArray(b.outstandingPerformers) &&
    typeof b.conclusion === "string"
  );
}

export function isValidTotalCallsPayload(body: unknown): body is TotalCallsPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.metadata === "object" &&
    b.metadata !== null &&
    typeof (b.metadata as Record<string, unknown>).cadence === "string" &&
    typeof (b.metadata as Record<string, unknown>).periodLabel === "string" &&
    typeof b.summary === "object" &&
    Array.isArray(b.teams) &&
    Array.isArray(b.topPerformers) &&
    Array.isArray(b.attentionByTeam) &&
    Array.isArray(b.teamRanking) &&
    typeof b.keyTakeaways === "object" &&
    typeof b.executiveSummary === "string"
  );
}

export function isValidWeekendPayload(body: unknown): body is WeekendPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.metadata === "object" &&
    b.metadata !== null &&
    typeof (b.metadata as Record<string, unknown>).cadence === "string" &&
    typeof (b.metadata as Record<string, unknown>).periodLabel === "string" &&
    Array.isArray((b.metadata as Record<string, unknown>).days) &&
    typeof b.summary === "object" &&
    Array.isArray(b.teams) &&
    Array.isArray(b.topPerformers) &&
    Array.isArray(b.attentionByTeam) &&
    Array.isArray(b.teamRanking) &&
    typeof b.keyTakeaways === "object" &&
    typeof b.executiveSummary === "string"
  );
}

const REQUIRED_CASE_FIELDS = [
  "date",
  "datetime",
  "sender",
  "subject",
  "description",
  "cdr",
  "tl",
  "type",
  "category",
  "year",
  "month",
  "day",
  "link",
] as const;

export function isValidCaseReviewPayload(body: unknown): body is CaseReviewPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (
    typeof b.metadata !== "object" ||
    b.metadata === null ||
    typeof (b.metadata as Record<string, unknown>).cadence !== "string" ||
    typeof (b.metadata as Record<string, unknown>).periodLabel !== "string"
  ) {
    return false;
  }
  if (!Array.isArray(b.cases)) return false;
  return b.cases.every((c) => {
    if (!c || typeof c !== "object") return false;
    const row = c as Record<string, unknown>;
    return REQUIRED_CASE_FIELDS.every((field) => field in row);
  });
}

export function isValidSFWeeklyPayload(body: unknown): body is SFWeeklyPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.metadata === "object" &&
    b.metadata !== null &&
    typeof (b.metadata as Record<string, unknown>).cadence === "string" &&
    typeof (b.metadata as Record<string, unknown>).periodLabel === "string" &&
    typeof b.summary === "object" &&
    Array.isArray(b.meetingTarget) &&
    Array.isArray(b.belowTarget)
  );
}

export function isValidICSRatioPayload(body: unknown): body is ICSRatioPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (
    typeof b.metadata !== "object" ||
    b.metadata === null ||
    typeof (b.metadata as Record<string, unknown>).cadence !== "string" ||
    typeof (b.metadata as Record<string, unknown>).periodLabel !== "string" ||
    typeof b.summary !== "object" ||
    b.summary === null ||
    !Array.isArray((b.summary as Record<string, unknown>).teamSnapshot) ||
    typeof b.narrative !== "string" ||
    !Array.isArray(b.tiers)
  ) {
    return false;
  }
  return (b.tiers as unknown[]).every((t) => {
    if (!t || typeof t !== "object") return false;
    const tier = t as Record<string, unknown>;
    return (
      typeof tier.key === "string" &&
      typeof tier.label === "string" &&
      typeof tier.rangeLabel === "string" &&
      typeof tier.note === "string" &&
      Array.isArray(tier.cdrs)
    );
  });
}

export function isValidICSInconsistencyPayload(body: unknown): body is ICSInconsistencyPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (
    typeof b.metadata !== "object" ||
    b.metadata === null ||
    typeof (b.metadata as Record<string, unknown>).cadence !== "string" ||
    typeof (b.metadata as Record<string, unknown>).periodLabel !== "string" ||
    !Array.isArray(b.contributors) ||
    (b.narrative !== undefined && typeof b.narrative !== "string")
  ) {
    return false;
  }
  return (b.contributors as unknown[]).every((c) => {
    if (!c || typeof c !== "object") return false;
    const contributor = c as Record<string, unknown>;
    return (
      typeof contributor.cdr === "string" &&
      typeof contributor.biCount === "number" &&
      typeof contributor.excelCount === "number" &&
      Array.isArray(contributor.issues) &&
      contributor.issues.every((i) => typeof i === "string")
    );
  });
}

function isValidCategoryRow(row: unknown): boolean {
  if (!row || typeof row !== "object") return false;
  const r = row as Record<string, unknown>;
  return (
    typeof r.category === "string" &&
    typeof r.previousShare === "number" &&
    typeof r.currentShare === "number" &&
    typeof r.trend === "string"
  );
}

export function isValidCSSPayload(body: unknown): body is CSSPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (
    typeof b.metadata !== "object" ||
    b.metadata === null ||
    typeof (b.metadata as Record<string, unknown>).cadence !== "string" ||
    typeof (b.metadata as Record<string, unknown>).periodLabel !== "string"
  ) {
    return false;
  }

  const volumeSummary = b.volumeSummary as Record<string, unknown> | undefined;
  if (
    !volumeSummary ||
    typeof volumeSummary !== "object" ||
    typeof volumeSummary.totalComplaints !== "number" ||
    typeof volumeSummary.avgPerDay !== "number" ||
    typeof volumeSummary.daysInPeriod !== "number" ||
    typeof volumeSummary.previousTotal !== "number" ||
    typeof volumeSummary.previousAvgPerDay !== "number" ||
    typeof volumeSummary.changePercent !== "number" ||
    typeof volumeSummary.insight !== "string" ||
    typeof volumeSummary.observation !== "string"
  ) {
    return false;
  }

  const distribution = b.distribution as Record<string, unknown> | undefined;
  if (
    !distribution ||
    typeof distribution !== "object" ||
    !Array.isArray(distribution.rows) ||
    !distribution.rows.every(isValidCategoryRow) ||
    typeof distribution.insight !== "string" ||
    typeof distribution.observation !== "string"
  ) {
    return false;
  }

  const secondaryCategories = b.secondaryCategories as Record<string, unknown> | undefined;
  if (
    !secondaryCategories ||
    typeof secondaryCategories !== "object" ||
    !Array.isArray(secondaryCategories.rows) ||
    !secondaryCategories.rows.every(isValidCategoryRow) ||
    typeof secondaryCategories.insight !== "string" ||
    typeof secondaryCategories.positiveFindings !== "string" ||
    typeof secondaryCategories.operationalConcerns !== "string"
  ) {
    return false;
  }

  const ranking = b.ranking as Record<string, unknown> | undefined;
  if (
    !ranking ||
    typeof ranking !== "object" ||
    !Array.isArray(ranking.rows) ||
    typeof ranking.note !== "string" ||
    !ranking.rows.every((row) => {
      if (!row || typeof row !== "object") return false;
      const r = row as Record<string, unknown>;
      return (
        typeof r.rank === "number" &&
        typeof r.cdr === "string" &&
        typeof r.totalComplaints === "number" &&
        typeof r.types === "string"
      );
    })
  ) {
    return false;
  }

  const conclusion = b.conclusion as Record<string, unknown> | undefined;
  if (
    !conclusion ||
    typeof conclusion !== "object" ||
    typeof conclusion.volume !== "string" ||
    typeof conclusion.structure !== "string" ||
    !Array.isArray(conclusion.positiveResults) ||
    !conclusion.positiveResults.every((s) => typeof s === "string") ||
    !Array.isArray(conclusion.operationalRisks) ||
    !conclusion.operationalRisks.every((s) => typeof s === "string")
  ) {
    return false;
  }

  return true;
}

export function isValidConversionTrackerPayload(body: unknown): body is ConversionTrackerPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  if (
    typeof b.metadata !== "object" ||
    b.metadata === null ||
    typeof (b.metadata as Record<string, unknown>).cadence !== "string" ||
    typeof (b.metadata as Record<string, unknown>).periodLabel !== "string"
  ) {
    return false;
  }

  const methodology = b.methodology as Record<string, unknown> | undefined;
  if (
    !methodology ||
    typeof methodology !== "object" ||
    typeof methodology.sfThreshold !== "number" ||
    typeof methodology.campThreshold !== "number" ||
    typeof methodology.sfThresholdBasis !== "string" ||
    typeof methodology.campThresholdBasis !== "string" ||
    typeof methodology.note !== "string"
  ) {
    return false;
  }

  const summary = b.summary as Record<string, unknown> | undefined;
  if (
    !summary ||
    typeof summary !== "object" ||
    typeof summary.totalEvaluated !== "number" ||
    typeof summary.clubCount !== "number" ||
    typeof summary.eligibleCount !== "number" ||
    typeof summary.belowThresholdCount !== "number"
  ) {
    return false;
  }

  if (
    !Array.isArray(b.observations) ||
    !b.observations.every((o) => typeof o === "string")
  ) {
    return false;
  }

  if (!Array.isArray(b.cdrs)) return false;
  const validStatuses = new Set(["70club", "eligible", "below-threshold"]);
  return b.cdrs.every((c) => {
    if (!c || typeof c !== "object") return false;
    const r = c as Record<string, unknown>;
    return (
      typeof r.cdr === "string" &&
      typeof r.team === "string" &&
      typeof r.totalCallsOverall === "number" &&
      typeof r.qualifiedPCsOverall === "number" &&
      typeof r.icsOverall === "number" &&
      typeof r.overallPct === "number" &&
      typeof r.totalCallsSF === "number" &&
      typeof r.qualifiedPCsSF === "number" &&
      typeof r.icsSF === "number" &&
      typeof r.sfPct === "number" &&
      typeof r.totalCallsCamp === "number" &&
      typeof r.qualifiedPCsCamp === "number" &&
      typeof r.icsCamp === "number" &&
      typeof r.campPct === "number" &&
      typeof r.status === "string" &&
      validStatuses.has(r.status as string)
    );
  });
}

function isValidTurnoverOutcome(outcome: string): boolean {
  return (
    outcome === "Offboarded" ||
    outcome === "Quit" ||
    (outcome.startsWith("Promoted to ") && outcome.length > "Promoted to ".length)
  );
}

export function isValidTurnoverPayload(body: unknown): body is TurnoverPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  // metadata is optional: an events-only payload is an additive ("delta") publish.
  if (b.metadata !== undefined) {
    const m = b.metadata as Record<string, unknown> | null;
    if (
      typeof m !== "object" ||
      m === null ||
      typeof m.cadence !== "string" ||
      typeof m.periodLabel !== "string" ||
      (m.mode !== undefined && m.mode !== "snapshot" && m.mode !== "delta")
    ) {
      return false;
    }
  }
  if (!Array.isArray(b.events) || b.events.length === 0) return false;
  return b.events.every((e) => {
    if (!e || typeof e !== "object") return false;
    const ev = e as Record<string, unknown>;
    if (
      typeof ev.cdr !== "string" ||
      typeof ev.outcome !== "string" ||
      !isValidTurnoverOutcome(ev.outcome) ||
      (ev.remove !== undefined && typeof ev.remove !== "boolean")
    ) {
      return false;
    }
    // A removal only needs to identify the event (cdr + outcome).
    if (ev.remove === true) return true;
    return (
      typeof ev.team === "string" &&
      typeof ev.date === "string" &&
      (ev.startDate === undefined || typeof ev.startDate === "string") &&
      (ev.note === undefined || typeof ev.note === "string") &&
      (ev.reasonCategory === undefined || typeof ev.reasonCategory === "string")
    );
  });
}

/** Fills in metadata for an events-only turnover payload, marking it as an additive delta. */
export function normalizeTurnoverPayload(payload: TurnoverPayload): TurnoverPayload {
  if (payload.metadata) return payload;
  return {
    metadata: {
      reportType: "CDR Turnover Report",
      cadence: "Daily",
      periodLabel: turnoverPeriodLabel(payload.events.filter((e) => !e.remove)),
      mode: "delta",
    },
    events: payload.events,
  };
}

const SCORECARD_STATUSES = ["Up to date", "Outdated", "Not reviewed"];

export function isValidScorecardPayload(body: unknown): body is ScorecardPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  const m = b.metadata as Record<string, unknown> | undefined;
  if (
    !m ||
    typeof m !== "object" ||
    typeof m.cadence !== "string" ||
    typeof m.periodLabel !== "string" ||
    typeof b.asOf !== "string" ||
    !Array.isArray(b.cdrs) ||
    b.cdrs.length === 0 ||
    !Array.isArray(b.weeks)
  ) {
    return false;
  }
  const cdrsOk = (b.cdrs as unknown[]).every((c) => {
    const r = c as Record<string, unknown>;
    return (
      typeof r.cdr === "string" &&
      typeof r.teamLead === "string" &&
      typeof r.callsReviewed === "number" &&
      typeof r.status === "string" &&
      SCORECARD_STATUSES.includes(r.status) &&
      (r.lastReviewed === undefined || typeof r.lastReviewed === "string") &&
      (r.daysSinceReview === undefined || typeof r.daysSinceReview === "number")
    );
  });
  if (!cdrsOk) return false;
  return (b.weeks as unknown[]).every((w) => {
    const r = w as Record<string, unknown>;
    return (
      typeof r.label === "string" &&
      Array.isArray(r.byLead) &&
      (r.byLead as unknown[]).every((l) => {
        const x = l as Record<string, unknown>;
        return typeof x.teamLead === "string" && typeof x.calls === "number";
      })
    );
  });
}

export function isValidAttendancePayload(body: unknown): body is AttendancePayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  const m = b.metadata as Record<string, unknown> | undefined;
  const mt = b.meeting as Record<string, unknown> | undefined;
  if (
    !m ||
    typeof m !== "object" ||
    typeof m.cadence !== "string" ||
    typeof m.periodLabel !== "string" ||
    !mt ||
    typeof mt !== "object" ||
    typeof mt.date !== "string" ||
    typeof mt.start !== "string" ||
    typeof mt.end !== "string" ||
    typeof mt.durationMinutes !== "number" ||
    mt.durationMinutes <= 0 ||
    !Array.isArray(b.records) ||
    b.records.length === 0
  ) {
    return false;
  }
  return (b.records as unknown[]).every((r) => {
    const x = r as Record<string, unknown>;
    return typeof x.cdr === "string" && typeof x.teamLead === "string" && typeof x.minutes === "number" && x.minutes >= 0 && (x.excused === undefined || typeof x.excused === "boolean");
  });
}

const CAMPAIGN_SOURCES = ["Salesforce + BI", "Salesforce only", "BI only"];
const CAMPAIGN_STATUSES = ["ok", "called_not_member", "member_no_calls", "campaign_not_in_bi", "bi_only"];
const optNum = (v: unknown) => v === undefined || v === null || typeof v === "number";

export function isValidCampaignPerformancePayload(body: unknown): body is CampaignPerformancePayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  const m = b.metadata as Record<string, unknown> | undefined;
  if (
    !m ||
    typeof m !== "object" ||
    typeof m.cadence !== "string" ||
    typeof m.periodLabel !== "string" ||
    !Array.isArray(b.campaigns) ||
    b.campaigns.length === 0 ||
    !Array.isArray(b.cdrs) ||
    (b.notes !== undefined && !(Array.isArray(b.notes) && b.notes.every((n) => typeof n === "string")))
  ) {
    return false;
  }
  const metrics = ["totalCalls", "uniqueCalls", "answered", "qualified", "ics", "convAnsweredPct"];
  const campaignsOk = (b.campaigns as unknown[]).every((c) => {
    const x = c as Record<string, unknown>;
    return (
      typeof x.campaign === "string" &&
      CAMPAIGN_SOURCES.includes(x.source as string) &&
      typeof x.language === "string" &&
      typeof x.sfMembers === "number" &&
      typeof x.cdrsWithCalls === "number" &&
      typeof x.cdrsConverting === "number" &&
      metrics.every((k) => optNum(x[k]))
    );
  });
  const names = new Set((b.campaigns as Record<string, unknown>[]).map((c) => c.campaign));
  const rowMetrics = [...metrics, "followUpLater", "answeredRatePct", "convQualifiedPct"];
  return (
    campaignsOk &&
    (b.cdrs as unknown[]).every((r) => {
      const x = r as Record<string, unknown>;
      return (
        typeof x.campaign === "string" &&
        names.has(x.campaign) &&
        typeof x.cdr === "string" &&
        typeof x.team === "string" &&
        typeof x.sfMember === "boolean" &&
        CAMPAIGN_STATUSES.includes(x.status as string) &&
        rowMetrics.every((k) => optNum(x[k]))
      );
    })
  );
}

export function isValidReportPayloadFor(
  reportType: ReportTypeSlug,
  body: unknown
): body is AnyReportPayload {
  if (reportType === "total-calls") return isValidTotalCallsPayload(body);
  if (reportType === "weekend-report") return isValidWeekendPayload(body);
  if (reportType === "cl-case-review") return isValidCaseReviewPayload(body);
  if (reportType === "sf-weekly") return isValidSFWeeklyPayload(body);
  if (reportType === "ic-show-up-rate") return isValidICSRatioPayload(body);
  if (reportType === "ic-inconsistency") return isValidICSInconsistencyPayload(body);
  if (reportType === "operational-complaints") return isValidCSSPayload(body);
  if (reportType === "conversion-tracker") return isValidConversionTrackerPayload(body);
  if (reportType === "cdr-turnover") return isValidTurnoverPayload(body);
  if (reportType === "cdr-scorecard") return isValidScorecardPayload(body);
  if (reportType === "cdr-attendance") return isValidAttendancePayload(body);
  if (reportType === "campaign-performance") return isValidCampaignPerformancePayload(body);
  return isValidReportPayload(body);
}

export async function insertReport(
  reportType: ReportTypeSlug,
  rawPayload: AnyReportPayload
): Promise<{ id: string }> {
  const payload =
    reportType === "cdr-turnover"
      ? normalizeTurnoverPayload(rawPayload as TurnoverPayload)
      : rawPayload;
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from(REPORTS_TABLE)
    .insert({
      report_type: reportType,
      cadence: payload.metadata.cadence,
      period_label: payload.metadata.periodLabel,
      data: payload,
    })
    .select("id, created_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { id: data.id };
}
