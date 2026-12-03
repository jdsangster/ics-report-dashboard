import {
  Activity,
  AlertTriangle,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardCheck,
  Gavel,
  LogOut,
  MessageSquareWarning,
  PhoneCall,
  Trophy,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface ReportTypeMeta {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  status: "live" | "coming-soon";
  /** false for reports that aren't published via the /admin JSON flow (e.g. static embeds). Defaults to true. */
  publishable?: boolean;
}

export const reportTypes: ReportTypeMeta[] = [
  {
    slug: "ics",
    name: "ICS Performance Report",
    description: "Inbound call (IC) volume, agent averages, and team totals — Daily, Weekend, and Weekly cadences.",
    icon: Activity,
    status: "live",
  },
  {
    slug: "sf-weekly",
    name: "SF Weekly Report",
    description: "Short Funnel coverage vs. the daily target, by CDR — who's meeting it and who isn't.",
    icon: Users,
    status: "live",
  },
  {
    slug: "total-calls",
    name: "Total Calls Report",
    description: "Aggregate call volume across all lines, teams, and channels.",
    icon: PhoneCall,
    status: "live",
  },
  {
    slug: "ic-show-up-rate",
    name: "IC and Show Up Rate",
    description: "Post-qualification conversion ranking — CDRs grouped into performance tiers from Elite to Critical Opportunity Area.",
    icon: UserCheck,
    status: "live",
  },
  {
    slug: "ic-inconsistency",
    name: "IC Inconsistency",
    description: "Flags mismatches between BI-reported and Excel-logged IC counts, and the disposition errors behind them.",
    icon: AlertTriangle,
    status: "live",
  },
  {
    slug: "operational-complaints",
    name: "Operational Complaint Analysis (CSS)",
    description: "Weekly complaint volume, category distribution, and CDR ranking — root-cause breakdown for the CDR team.",
    icon: MessageSquareWarning,
    status: "live",
  },
  {
    slug: "cl-case-review",
    name: "CL Case Review",
    description: "Case-level review outcomes and quality audit findings — CDR and Setter case log with filters, charts, and search.",
    icon: Gavel,
    status: "live",
  },
  {
    slug: "weekend-report",
    name: "Weekend Report",
    description: "Weekend IC production by team, top performers, and coverage gaps.",
    icon: CalendarDays,
    status: "live",
  },
  {
    slug: "conversion-tracker",
    name: "CDR Conversion Tracker",
    description: "Weekly ICs-over-Qualified-PCs conversion ranking, filtered to a reliable volume in both Short Funnel and Campaigns — \"The 70% Club\".",
    icon: Trophy,
    status: "live",
  },
  {
    slug: "cdr-turnover",
    name: "CDR Turnover Report",
    description: "Log of CDR offboardings, resignations, and promotions, with the reason behind each exit, by team and date.",
    icon: LogOut,
    status: "live",
  },
  {
    slug: "cdr-scorecard",
    name: "CDR Scorecard",
    description: "Call reviews by team lead — who is reviewing the most of their CDRs, calls reviewed per week, and which CDRs are overdue.",
    icon: ClipboardCheck,
    status: "live",
  },
  {
    slug: "cdr-attendance",
    name: "CDR Attendance",
    description: "Attendance at the Tuesday and Friday CDR meetings — which team attends the least, meeting by meeting, and which CDRs keep missing.",
    icon: CalendarCheck,
    status: "live",
  },
  {
    slug: "campaign-performance",
    name: "Campaign Performance",
    description: "Calls, answered calls and ICs by campaign and CDR from BI, checked against each campaign's members in Salesforce.",
    icon: ChartNoAxesColumn,
    status: "live",
  },
  {
    slug: "events-performance",
    name: "Events Performance",
    description: "CDR assignments across Calendly events, with each CDR's overall Short Funnel conversion.",
    icon: CalendarDays,
    status: "live",
    publishable: false,
  },
];

export function getReportType(slug: string): ReportTypeMeta | undefined {
  return reportTypes.find((r) => r.slug === slug);
}
