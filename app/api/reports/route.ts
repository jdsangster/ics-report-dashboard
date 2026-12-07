import { NextRequest, NextResponse } from "next/server";
import { mockReports } from "@/lib/mockData";
import { mockTotalCallsReports } from "@/lib/totalCallsMockData";
import { mockWeekendReports } from "@/lib/weekendMockData";
import { mockCaseReviewReports } from "@/lib/caseReviewMockData";
import { mockSFWeeklyReports } from "@/lib/sfWeeklyMockData";
import { mockICSRatioReports } from "@/lib/icsRatioMockData";
import { mockICSInconsistencyReports } from "@/lib/icsInconsistencyMockData";
import { mockCSSReports } from "@/lib/cssMockData";
import { mockConversionTrackerReports } from "@/lib/conversionTrackerMockData";
import { mockTurnoverReports } from "@/lib/turnoverMockData";
import { mockScorecardReports } from "@/lib/scorecardMockData";
import { mockAttendanceReports } from "@/lib/attendanceMockData";
import { mockCampaignPerformanceReports } from "@/lib/campaignMockData";
import { getSupabaseServerClient, REPORTS_TABLE } from "@/lib/supabaseClient";
import {
  CaseReviewData,
  ConversionTrackerData,
  CSSData,
  ICSRatioData,
  ICSInconsistencyData,
  ReportData,
  ScorecardData,
  AttendanceData,
  CampaignPerformanceData,
  SFWeeklyData,
  TotalCallsData,
  TurnoverData,
  WeekendData,
} from "@/lib/types";
import { REPORT_TYPE_SLUGS, ReportTypeSlug } from "@/lib/reports";
import { mergeTurnoverRows, TurnoverRow } from "@/lib/turnoverMerge";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

/** Normalize existing report data so Team 3 is attributed to its current leader everywhere. */
function normalizeTeam3Leader<T>(value: T): T {
  if (Array.isArray(value)) return value.map(normalizeTeam3Leader) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, normalizeTeam3Leader(item)])
    ) as T;
  }
  if (typeof value === "string") {
    const normalized = value.replaceAll("Team Mairenis", "Team Nicolas Soto");
    return (normalized === "For Mairenis" ? normalized : normalized.replaceAll("Mairenis", "Nicolas Soto")) as T;
  }
  return value;
}

function getMockReports(reportType: ReportTypeSlug) {
  if (reportType === "total-calls") return mockTotalCallsReports;
  if (reportType === "weekend-report") return mockWeekendReports;
  if (reportType === "cl-case-review") return mockCaseReviewReports;
  if (reportType === "sf-weekly") return mockSFWeeklyReports;
  if (reportType === "ic-show-up-rate") return mockICSRatioReports;
  if (reportType === "ic-inconsistency") return mockICSInconsistencyReports;
  if (reportType === "operational-complaints") return mockCSSReports;
  if (reportType === "conversion-tracker") return mockConversionTrackerReports;
  if (reportType === "cdr-turnover") return mockTurnoverReports;
  if (reportType === "cdr-scorecard") return mockScorecardReports;
  if (reportType === "cdr-attendance") return mockAttendanceReports;
  if (reportType === "campaign-performance") return mockCampaignPerformanceReports;
  return mockReports;
}

export async function GET(req: NextRequest) {
  const typeParam = req.nextUrl.searchParams.get("type") ?? "ics";
  const reportType: ReportTypeSlug = REPORT_TYPE_SLUGS.includes(typeParam as ReportTypeSlug)
    ? (typeParam as ReportTypeSlug)
    : "ics";

  if (DEMO_MODE) {
    const reports = normalizeTeam3Leader(getMockReports(reportType));
    return NextResponse.json({ source: "mock", count: reports.length, reports });
  }

  const supabase = getSupabaseServerClient();

  if (reportType === "cdr-turnover") {
    // The turnover log is built from every published row: full-list rows reset the state,
    // additive rows apply on top (see mergeTurnoverRows). The page gets one merged report.
    const { data: rows, error: turnoverError } = await supabase
      .from(REPORTS_TABLE)
      .select("id, created_at, data")
      .eq("report_type", reportType)
      .order("created_at", { ascending: true });
    if (turnoverError) {
      return NextResponse.json({ error: turnoverError.message }, { status: 500 });
    }
    if (!rows || rows.length === 0) {
      return NextResponse.json({ source: "live", count: 0, reports: [] });
    }
    const merged = mergeTurnoverRows(
      rows.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        metadata: row.data.metadata,
        events: row.data.events,
      })) as TurnoverRow[]
    );
    const latest = rows[rows.length - 1];
    const report: TurnoverData = {
      id: latest.id,
      createdAt: latest.created_at,
      metadata: {
        reportType: "CDR Turnover Report",
        cadence: "Daily",
        periodLabel: merged.periodLabel,
        mode: "snapshot",
      },
      events: normalizeTeam3Leader(merged.events),
    };
    return NextResponse.json({ source: "live", count: 1, reports: [report] });
  }

  const { data, error } = await supabase
    .from(REPORTS_TABLE)
    .select("id, created_at, data")
    .eq("report_type", reportType)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const reports: (
    | ReportData
    | TotalCallsData
    | WeekendData
    | CaseReviewData
    | SFWeeklyData
    | ICSRatioData
    | ICSInconsistencyData
    | CSSData
    | ConversionTrackerData
    | TurnoverData
    | ScorecardData
    | AttendanceData
    | CampaignPerformanceData
  )[] = (data ?? []).map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    ...normalizeTeam3Leader(row.data),
  }));

  return NextResponse.json({ source: "live", count: reports.length, reports });
}
