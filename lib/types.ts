export type Cadence = "Daily" | "Weekend" | "Weekly";
export type SummaryStatus = "growth" | "decline" | "flat";
export type Badge = "🔺" | "🔻" | "➖" | "New";

export interface ReportMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
  filename?: string;
}

export interface ReportSummary {
  totalLabel: string;
  currentValue: number;
  previousValue: number;
  diffText: string;
  status: SummaryStatus;
}

export interface OutstandingPerformer {
  cdr: string;
  team: string;
  totalIC: number;
  workedDays: number;
  avgDay: number;
}

export interface ComparisonRow {
  cdr: string;
  team: string;
  prevAvg: number;
  currentAvg: number;
  diff: string;
  badge: Badge;
}

export interface TeamTotal {
  team: string;
  total: number;
}

export interface ReportHighlights {
  mostImproved: string[];
  biggestDeclines: string[];
  observations: string[];
}

export interface OrganizationalChange {
  contributor: string;
  icGenerated: number;
  status: string;
}

/** Shape stored in Supabase's `reports.data` JSONB column (and returned by the webhook payload). */
export interface ReportPayload {
  metadata: ReportMetadata;
  summary: ReportSummary;
  outstandingPerformers: OutstandingPerformer[];
  comparisonTable: ComparisonRow[];
  teamTotals: TeamTotal[];
  highlights: ReportHighlights;
  organizationalChanges?: OrganizationalChange[];
  conclusion: string;
}

/** ReportPayload plus the row identity/timestamp assigned once it's persisted. */
export interface ReportData extends ReportPayload {
  id: string;
  createdAt?: string;
}

/** Minimal shape shared by every report type — enough for header filtering/selection. */
export interface ReportListItem {
  id: string;
  metadata: {
    cadence: Cadence;
    periodLabel: string;
  };
}

// ---------------------------------------------------------------------------
// Total Calls Report
// ---------------------------------------------------------------------------

export interface TotalCallsMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

export interface TotalCallsSummary {
  totalCalls: number;
  adjustedActiveCalls: number;
  totalICs: number;
  excludedContributors: string[];
  excludedCalls: number;
}

export interface TeamCallsHighlight {
  cdr: string;
  calls: number;
  ics: number;
}

export interface TeamCallsStat {
  team: string;
  totalCalls: number;
  totalICs: number;
  highlights: TeamCallsHighlight[];
  analysis: string;
}

export interface TopPerformer {
  rank: number;
  cdr: string;
  team: string;
  calls: number;
}

export interface AttentionDay {
  date: string;
  calls: number;
}

export interface ContributorAttention {
  cdr: string;
  belowTargetDays: AttentionDay[];
}

export interface TeamAttention {
  team: string;
  contributors: ContributorAttention[];
}

export interface TeamRanking {
  rank: number;
  team: string;
  calls: number;
  ics: number;
}

export interface TotalCallsKeyTakeaways {
  positiveTrends: string[];
  opportunities: string[];
  mainAttentionPoints: string[];
}

/** Shape stored in Supabase's `reports.data` JSONB column for the Total Calls report type. */
export interface TotalCallsPayload {
  metadata: TotalCallsMetadata;
  summary: TotalCallsSummary;
  teams: TeamCallsStat[];
  topPerformers: TopPerformer[];
  attentionByTeam: TeamAttention[];
  teamRanking: TeamRanking[];
  keyTakeaways: TotalCallsKeyTakeaways;
  executiveSummary: string;
}

export interface TotalCallsData extends TotalCallsPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// Weekend Report
// ---------------------------------------------------------------------------

export interface WeekendMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
  /** The weekend's calendar dates, e.g. ["15/08", "16/08"] — used as attention-table column headers. */
  days: string[];
}

export interface WeekendSummary {
  totalICs: number;
  benchmarkPerDay: number;
  leadingTeam: string;
}

export interface WeekendTeamHighlight {
  cdr: string;
  ics: number;
}

export interface WeekendTeamStat {
  team: string;
  totalICs: number;
  highlights: WeekendTeamHighlight[];
  analysis: string;
}

export interface WeekendTopPerformer {
  rank: number;
  cdr: string;
  team: string;
  ics: number;
}

export interface WeekendDayValue {
  date: string;
  /** null when the contributor didn't work that day (rendered as "—"). */
  ics: number | null;
}

export interface WeekendContributorAttention {
  cdr: string;
  days: WeekendDayValue[];
}

export interface WeekendTeamAttention {
  team: string;
  contributors: WeekendContributorAttention[];
}

export interface WeekendTeamRanking {
  rank: number;
  team: string;
  ics: number;
}

export interface WeekendKeyTakeaways {
  positiveTrends: string[];
  opportunities: string[];
  mainAttentionPoints: string[];
}

/** Shape stored in Supabase's `reports.data` JSONB column for the Weekend report type. */
export interface WeekendPayload {
  metadata: WeekendMetadata;
  summary: WeekendSummary;
  teams: WeekendTeamStat[];
  topPerformers: WeekendTopPerformer[];
  attentionByTeam: WeekendTeamAttention[];
  teamRanking: WeekendTeamRanking[];
  keyTakeaways: WeekendKeyTakeaways;
  executiveSummary: string;
}

export interface WeekendData extends WeekendPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// CL Case Review
// ---------------------------------------------------------------------------

/** One row of the CDR & Setter case log, exactly as the dashboard's JS renders it. */
export interface CaseRecord {
  date: string; // ISO "YYYY-MM-DD"
  datetime: string; // "YYYY-MM-DD 00:00"
  sender: string;
  subject: string;
  description: string;
  cdr: string;
  tl: string;
  type: string;
  category: string;
  year: number;
  month: number;
  day: number;
  link: string;
}

export interface CaseReviewMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

/** Shape stored in Supabase's `reports.data` JSONB column for the CL Case Review report type. */
export interface CaseReviewPayload {
  metadata: CaseReviewMetadata;
  cases: CaseRecord[];
}

export interface CaseReviewData extends CaseReviewPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// SF Weekly Report (Short Funnel coverage)
// ---------------------------------------------------------------------------

export interface SFCdrStat {
  cdr: string;
  team: string;
  avgSfPerDay: number;
  daysBelowTarget: number;
  /** Only reported for CDRs meeting the target in the source report. */
  daysEvaluated?: number;
}

export interface SFWeeklySummary {
  cdrsEvaluated: number;
  meetingCoverageTarget: number;
  belowCoverageTarget: number;
  coverageRate: string;
}

export interface SFWeeklyMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
  benchmarkPerDay: number;
}

/** Shape stored in Supabase's `reports.data` JSONB column for the SF Weekly report type. */
export interface SFWeeklyPayload {
  metadata: SFWeeklyMetadata;
  summary: SFWeeklySummary;
  meetingTarget: SFCdrStat[];
  belowTarget: SFCdrStat[];
}

export interface SFWeeklyData extends SFWeeklyPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// IC and Show Up Rate (ICS Ratio Ranking)
// ---------------------------------------------------------------------------

export type ICSRatioTierKey = "elite" | "high" | "solid" | "opportunity" | "critical";

export interface ICSRatioCdr {
  cdr: string;
  ratio: number;
}

export interface ICSRatioTier {
  key: ICSRatioTierKey;
  label: string;
  rangeLabel: string;
  cdrs: ICSRatioCdr[];
  note: string;
}

export interface ICSRatioSummary {
  description: string;
  teamSnapshot: string[];
}

export interface ICSRatioMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

/** Shape stored in Supabase's `reports.data` JSONB column for the IC and Show Up Rate report type. */
export interface ICSRatioPayload {
  metadata: ICSRatioMetadata;
  summary: ICSRatioSummary;
  tiers: ICSRatioTier[];
  narrative: string;
}

export interface ICSRatioData extends ICSRatioPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// IC Inconsistency
// ---------------------------------------------------------------------------

export interface ICSInconsistencyMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

export interface ICSInconsistencyContributor {
  cdr: string;
  biCount: number;
  excelCount: number;
  issues: string[];
}

/** Shape stored in Supabase's `reports.data` JSONB column for the IC Inconsistency report type. */
export interface ICSInconsistencyPayload {
  metadata: ICSInconsistencyMetadata;
  contributors: ICSInconsistencyContributor[];
  narrative?: string;
}

export interface ICSInconsistencyData extends ICSInconsistencyPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// CSS Analysis Report (Operational Complaint Analysis)
// ---------------------------------------------------------------------------

export interface CSSMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

export interface CSSVolumeSummary {
  totalComplaints: number;
  avgPerDay: number;
  daysInPeriod: number;
  previousTotal: number;
  previousAvgPerDay: number;
  changePercent: number;
  insight: string;
  observation: string;
}

export interface CSSCategoryRow {
  category: string;
  previousShare: number;
  currentShare: number;
  trend: string;
}

export interface CSSDistribution {
  rows: CSSCategoryRow[];
  insight: string;
  observation: string;
}

export interface CSSSecondaryCategories {
  rows: CSSCategoryRow[];
  insight: string;
  positiveFindings: string;
  operationalConcerns: string;
}

export interface CSSCdrRank {
  rank: number;
  cdr: string;
  totalComplaints: number;
  types: string;
}

export interface CSSRanking {
  rows: CSSCdrRank[];
  note: string;
}

export interface CSSConclusion {
  volume: string;
  structure: string;
  positiveResults: string[];
  operationalRisks: string[];
}

/** Shape stored in Supabase's `reports.data` JSONB column for the CSS Analysis report type. */
export interface CSSPayload {
  metadata: CSSMetadata;
  volumeSummary: CSSVolumeSummary;
  distribution: CSSDistribution;
  secondaryCategories: CSSSecondaryCategories;
  ranking: CSSRanking;
  conclusion: CSSConclusion;
}

export interface CSSData extends CSSPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// CDR Conversion Tracker ("The 70% Club")
// ---------------------------------------------------------------------------

export type ConversionStatus = "70club" | "eligible" | "below-threshold";

export interface ConversionTrackerMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

export interface ConversionTrackerMethodology {
  /** Minimum Qualified PCs (Short Funnel) a CDR needs to be eligible for the ranking. */
  sfThreshold: number;
  /** Minimum Qualified PCs (Campaigns) a CDR needs to be eligible for the ranking. */
  campThreshold: number;
  /** How each threshold was derived, e.g. "Average Qualified PCs among CDRs with Short Funnel activity this week". */
  sfThresholdBasis: string;
  campThresholdBasis: string;
  note: string;
}

export interface ConversionTrackerSummary {
  totalEvaluated: number;
  clubCount: number;
  eligibleCount: number;
  belowThresholdCount: number;
}

export interface ConversionTrackerCdr {
  cdr: string;
  team: string;
  totalCallsOverall: number;
  qualifiedPCsOverall: number;
  icsOverall: number;
  overallPct: number;
  totalCallsSF: number;
  qualifiedPCsSF: number;
  icsSF: number;
  sfPct: number;
  totalCallsCamp: number;
  qualifiedPCsCamp: number;
  icsCamp: number;
  campPct: number;
  status: ConversionStatus;
}

/** Shape stored in Supabase's `reports.data` JSONB column for the CDR Conversion Tracker report type. */
export interface ConversionTrackerPayload {
  metadata: ConversionTrackerMetadata;
  methodology: ConversionTrackerMethodology;
  summary: ConversionTrackerSummary;
  cdrs: ConversionTrackerCdr[];
  observations: string[];
}

export interface ConversionTrackerData extends ConversionTrackerPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// CDR Turnover Report
// ---------------------------------------------------------------------------

export type TurnoverOutcome = "Offboarded" | "Quit" | `Promoted to ${string}`;

export function isPromotion(outcome: TurnoverOutcome): boolean {
  return outcome.startsWith("Promoted to ");
}

export interface TurnoverEvent {
  cdr: string;
  team: string;
  outcome: TurnoverOutcome;
  /** ISO "YYYY-MM-DD" — the date the outcome took effect. */
  date: string;
  /** ISO "YYYY-MM-DD", optional — when the CDR started, if known. */
  startDate?: string;
  /** Optional free-text reason/context. */
  note?: string;
  /** Optional short label (e.g. "Studies") used to group exit reasons in the quarterly summary. */
  reasonCategory?: string;
  /** Additive publishes only: true deletes the existing event with the same cdr + outcome. */
  remove?: boolean;
}

export interface TurnoverMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
  /**
   * "snapshot" (default, legacy): `events` is the complete current list and replaces everything before it.
   * "delta": `events` are only new/corrected/removed events, applied on top of the latest state.
   */
  mode?: "snapshot" | "delta";
}

/** Shape stored in Supabase's `reports.data` JSONB column for the CDR Turnover report type. */
export interface TurnoverPayload {
  metadata: TurnoverMetadata;
  events: TurnoverEvent[];
}

export interface TurnoverData extends TurnoverPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// CDR Scorecard (call reviews by team lead)
// ---------------------------------------------------------------------------

export type ScorecardStatus = "Up to date" | "Outdated" | "Not reviewed";

export interface ScorecardMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

export interface ScorecardCdr {
  cdr: string;
  /** Current team lead's first name; historical reports may retain a former lead. */
  teamLead: string;
  /** Total call reviews logged for this CDR. */
  callsReviewed: number;
  /** ISO "YYYY-MM-DD" of the most recent review; omitted when never reviewed. */
  lastReviewed?: string;
  daysSinceReview?: number;
  status: ScorecardStatus;
}

export interface ScorecardWeek {
  /** "MM/DD – MM/DD" (Monday – Sunday). */
  label: string;
  /** Call reviews logged that week, per team lead. */
  byLead: { teamLead: string; calls: number }[];
}

/** Shape stored in Supabase's `reports.data` JSONB column for the CDR Scorecard report type. */
export interface ScorecardPayload {
  metadata: ScorecardMetadata;
  /** ISO "YYYY-MM-DD" the scorecard was read on. */
  asOf: string;
  cdrs: ScorecardCdr[];
  /** Oldest first; the last entry is the most recent (possibly partial) week. */
  weeks: ScorecardWeek[];
}

export interface ScorecardData extends ScorecardPayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// CDR Attendance (CDR meetings, from the Zoom participants export)
// ---------------------------------------------------------------------------

export interface AttendanceMetadata {
  reportType: string;
  cadence: Cadence;
  periodLabel: string;
}

export interface AttendanceMeeting {
  /** ISO "YYYY-MM-DD" of the meeting (Tuesdays and Fridays). */
  date: string;
  /** "HH:mm" (24h): when the CDRs were admitted from the waiting room. */
  start: string;
  /** "HH:mm" (24h): when the meeting ended. */
  end: string;
  /** Minutes between start and end; the 90% attendance rule is measured against this. */
  durationMinutes: number;
}

export interface AttendanceRecord {
  cdr: string;
  /** Current team lead's first name; historical reports may retain a former lead. */
  teamLead: string;
  /** Minutes the CDR was in the meeting between start and end (0 when absent). */
  minutes: number;
  /** true when the CDR couldn't attend because of their schedule (day off or shift). Omitted otherwise. */
  excused?: boolean;
}

/** Shape stored in Supabase's `reports.data` JSONB column for the CDR Attendance report type: one row per meeting. */
export interface AttendancePayload {
  metadata: AttendanceMetadata;
  meeting: AttendanceMeeting;
  /** Every CDR on the active roster, including the ones who did not join. */
  records: AttendanceRecord[];
}

export interface AttendanceData extends AttendancePayload {
  id: string;
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// Campaign Performance — BI call metrics per campaign and CDR, crossed with the
// campaign's members in Salesforce. One publish = one period.
// ---------------------------------------------------------------------------

/** Where a campaign shows up: in both systems, only in Salesforce (no calls in BI), or only in BI. */
export type CampaignSource = "Salesforce + BI" | "Salesforce only" | "BI only";

/**
 * ok                 – member in Salesforce with calls in BI
 * called_not_member  – called the campaign in BI but isn't a Salesforce member
 * member_no_calls    – Salesforce member with no calls in BI
 * campaign_not_in_bi – the campaign doesn't appear in BI at all
 * bi_only            – the campaign only exists in BI
 */
export type CampaignCdrStatus = "ok" | "called_not_member" | "member_no_calls" | "campaign_not_in_bi" | "bi_only";

export interface CampaignPerformanceMetadata {
  reportType: string;
  cadence: string;
  periodLabel: string;
  /** ISO "YYYY-MM-DD" */
  periodStart?: string;
  periodEnd?: string;
}

export interface CampaignSummary {
  campaign: string;
  source: CampaignSource;
  language: string;
  sfMembers: number;
  cdrsWithCalls: number;
  cdrsConverting: number;
  /** BI totals — omitted (or null) when the campaign has no BI data. */
  totalCalls?: number | null;
  uniqueCalls?: number | null;
  answered?: number | null;
  qualified?: number | null;
  ics?: number | null;
  /** ICs ÷ answered, 0–100. */
  convAnsweredPct?: number | null;
}

export interface CampaignCdrRow {
  campaign: string;
  cdr: string;
  team: string;
  sfMember: boolean;
  status: CampaignCdrStatus;
  totalCalls?: number | null;
  uniqueCalls?: number | null;
  answered?: number | null;
  qualified?: number | null;
  ics?: number | null;
  followUpLater?: number | null;
  /** answered ÷ total calls, 0–100 */
  answeredRatePct?: number | null;
  /** ICs ÷ answered, 0–100 */
  convAnsweredPct?: number | null;
  /** ICs ÷ qualified, 0–100 */
  convQualifiedPct?: number | null;
}

export interface CampaignPerformancePayload {
  metadata: CampaignPerformanceMetadata;
  campaigns: CampaignSummary[];
  cdrs: CampaignCdrRow[];
  notes?: string[];
}

export interface CampaignPerformanceData extends CampaignPerformancePayload {
  id: string;
  createdAt?: string;
}
