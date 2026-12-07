# All Report Prompts — Colombo&Hurd Reports Center

This is a single combined reference containing every `docs/CLAUDE_*_PROMPT.md` file in this repo — one prompt template per report type, each one a strict instruction block you paste into the Claude chat/project that already generates that report, so it also outputs a matching JSON block ready to paste into `/admin`.

Each report type still has its own standalone file in `docs/` (linked below) — this file just puts them all in one place for quick reference. If you only need one report type's prompt, the standalone file is lighter to work with; use this one when you want the full picture or need to hand the whole set to someone else.

> **⚠️ If you're pasting this whole file into a chat** (rather than copying just the one section
> you need), the assistant now has all 10 schemas in front of it at once — nothing here tells it
> which one applies. **Say explicitly which report type you're generating** (e.g. "generate the
> JSON for the Weekend Report, section 8 — use only that schema, ignore the other nine") before
> it writes anything. Skipping this has caused a chat to build JSON against the wrong schema
> (e.g. the ICS Performance Report shape instead of the Weekend Report one), which the dashboard
> then rejects on publish. When possible, copying only the relevant section below avoids the
> problem entirely.

## Contents

1. [ICS Performance Report](#1-ics-performance-report) — [`docs/CLAUDE_ICS_REPORT_PROMPT.md`](CLAUDE_ICS_REPORT_PROMPT.md)
2. [SF Weekly Report](#2-sf-weekly-report) — [`docs/CLAUDE_SF_WEEKLY_PROMPT.md`](CLAUDE_SF_WEEKLY_PROMPT.md)
3. [Total Calls Report](#3-total-calls-report) — [`docs/CLAUDE_TOTAL_CALLS_PROMPT.md`](CLAUDE_TOTAL_CALLS_PROMPT.md)
4. [IC and Show Up Rate](#4-ic-and-show-up-rate) — [`docs/CLAUDE_IC_SHOW_UP_RATE_PROMPT.md`](CLAUDE_IC_SHOW_UP_RATE_PROMPT.md)
5. [IC Inconsistency](#5-ic-inconsistency) — [`docs/CLAUDE_IC_INCONSISTENCY_PROMPT.md`](CLAUDE_IC_INCONSISTENCY_PROMPT.md)
6. [Operational Complaint Analysis (CSS)](#6-operational-complaint-analysis-css) — [`docs/CLAUDE_CSS_ANALYSIS_PROMPT.md`](CLAUDE_CSS_ANALYSIS_PROMPT.md)
7. [CL Case Review](#7-cl-case-review) — [`docs/CLAUDE_CL_CASE_REVIEW_PROMPT.md`](CLAUDE_CL_CASE_REVIEW_PROMPT.md)
8. [Weekend Report](#8-weekend-report) — [`docs/CLAUDE_WEEKEND_REPORT_PROMPT.md`](CLAUDE_WEEKEND_REPORT_PROMPT.md)
9. [CDR Conversion Tracker](#9-cdr-conversion-tracker) — [`docs/CLAUDE_CDR_CONVERSION_TRACKER_PROMPT.md`](CLAUDE_CDR_CONVERSION_TRACKER_PROMPT.md)
10. [CDR Turnover Report](#10-cdr-turnover-report) — [`docs/CLAUDE_CDR_TURNOVER_PROMPT.md`](CLAUDE_CDR_TURNOVER_PROMPT.md)
12. [CDR Scorecard](#12-cdr-scorecard) — [`docs/CLAUDE_CDR_SCORECARD_PROMPT.md`](CLAUDE_CDR_SCORECARD_PROMPT.md)
13. [CDR Attendance](#13-cdr-attendance) — [`docs/CLAUDE_CDR_ATTENDANCE_PROMPT.md`](CLAUDE_CDR_ATTENDANCE_PROMPT.md)
14. [Campaign Performance](#14-campaign-performance) — [`docs/CLAUDE_CAMPAIGN_PERFORMANCE_PROMPT.md`](CLAUDE_CAMPAIGN_PERFORMANCE_PROMPT.md)

Publishing is the same last step for all thirteen: copy the JSON block Claude generates, go to `/admin`, log in, pick the matching report type from **Tipo de reporte**, paste the JSON, click **Publicar reporte**. It appears immediately on that report's dashboard page.

---

## 1. ICS Performance Report

Paste the block below into the Claude chat/project where you already upload the Power BI Excel export — either as a permanent instruction for that chat/project, or right after you ask for the weekly report. Claude should keep generating the usual Word/Teams report, **and additionally** output a JSON block in the exact format the dashboard expects, ready to paste into `/admin`.

This prompt is written to be strict on purpose — a previous attempt produced JSON with the wrong field names (`name` instead of `cdr`, a flat `period` instead of nested `metadata.periodLabel`, etc.), which the dashboard rejected. The instructions below spell out the exact keys and explicitly list the mistakes to avoid.

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract, not a
style guide — an automated system parses this JSON and will reject it if any
key is renamed, missing, restructured, or spelled differently. Do not "improve"
or reword the field names, even if a different name feels more natural.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": string,        // e.g. "Power BI ICS Report"
    "cadence": "Weekly" | "Daily" | "Weekend",
    "periodLabel": string        // e.g. "07/27 – 08/02"
  },
  "summary": {
    "totalLabel": string,        // "Weekly Total" | "Daily Total" | "Weekend Total"
    "currentValue": number,
    "previousValue": number,
    "diffText": string,          // e.g. "-258 IC (-16.7%)" — ONE combined string
    "status": "growth" | "decline" | "flat"
  },
  "outstandingPerformers": [
    { "cdr": string, "team": string, "totalIC": number, "workedDays": number, "avgDay": number }
  ],
  "comparisonTable": [
    { "cdr": string, "team": string, "prevAvg": number, "currentAvg": number, "diff": string, "badge": "🔺" | "🔻" | "➖" | "New" }
  ],
  "teamTotals": [
    { "team": string, "total": number }
  ],
  "highlights": {
    "mostImproved": string[],    // e.g. "Marialys Ramirez 🔺+4.2"
    "biggestDeclines": string[],
    "observations": string[]     // REQUIRED — do not omit this array
  },
  "organizationalChanges": [     // OPTIONAL — omit the whole key if there were none this period
    { "contributor": string, "icGenerated": number, "status": string }
  ],
  "conclusion": string           // if long, separate into 2-4 short paragraphs
                                  // using a blank line ("\n\n") between them
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- Person's name is always "cdr" in outstandingPerformers and comparisonTable —
  never "name".
- Person's name is "contributor" in organizationalChanges — never "name".
- metadata.periodLabel — never a top-level "period" field.
- summary.diffText is ONE string combining the diff and percentage —
  never separate "diff" (number) and "diffPercent" fields.
- teamTotals uses "total" — never "totalIC" or "totalCalls".
- highlights.observations is REQUIRED. It must always be present with at
  least 2-4 entries, even if you also write it in the narrative report.
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

RULES:
- "cadence" is "Weekly", "Daily", or "Weekend" based on the report period.
- "totalLabel" must match cadence: "Weekly Total", "Daily Total", or "Weekend Total".
- summary.status is "growth" if currentValue > previousValue, "decline" if
  lower, "flat" if equal.
- comparisonTable[].badge:
  - "🔺" when diff is positive
  - "🔻" when diff is negative
  - "➖" when diff is exactly 0.0
  - "New" when the contributor had no prevAvg last period (prevAvg: 0)
- comparisonTable[].diff is a signed string, e.g. "+4.2", "-5.2", "0.0", or
  the literal string "New" when badge is "New".
- outstandingPerformers includes only contributors with avgDay >= 10.0.
- highlights.mostImproved / biggestDeclines: up to 5 each, formatted exactly
  like the narrative report ("Name 🔺+X.X").

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, summary, outstandingPerformers,
    comparisonTable, teamTotals, highlights, conclusion (+ organizationalChanges
    if applicable) — no other top-level keys.
[ ] metadata is a nested object with reportType, cadence, periodLabel.
[ ] Every person in outstandingPerformers and comparisonTable uses "cdr".
[ ] Every person in organizationalChanges uses "contributor".
[ ] summary has a single "diffText" string, not separate diff/diffPercent.
[ ] teamTotals items use "total".
[ ] highlights.observations is present and non-empty.

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (with a real example based on Week 5)

```json
{
  "metadata": {
    "reportType": "Power BI ICS Report",
    "cadence": "Weekly",
    "periodLabel": "07/27 – 08/02"
  },
  "summary": {
    "totalLabel": "Weekly Total",
    "currentValue": 1285,
    "previousValue": 1543,
    "diffText": "-258 IC (-16.7%)",
    "status": "decline"
  },
  "outstandingPerformers": [
    { "cdr": "Lucia Tellez", "team": "Team Angelo", "totalIC": 60, "workedDays": 5, "avgDay": 12.0 }
  ],
  "comparisonTable": [
    { "cdr": "Marialys Ramirez", "team": "Team Nicolas Soto", "prevAvg": 5.6, "currentAvg": 9.8, "diff": "+4.2", "badge": "🔺" },
    { "cdr": "Ianis Gavriz", "team": "Team Angelo", "prevAvg": 7.8, "currentAvg": 7.8, "diff": "0.0", "badge": "➖" },
    { "cdr": "Alejandro Portillo", "team": "Team Angelo", "prevAvg": 13.8, "currentAvg": 8.6, "diff": "-5.2", "badge": "🔻" },
    { "cdr": "Diego Brandan", "team": "Team Ruth", "prevAvg": 0, "currentAvg": 6.5, "diff": "New", "badge": "New" }
  ],
  "teamTotals": [
    { "team": "Team Angelo", "total": 493 },
    { "team": "Team Ruth", "total": 393 },
    { "team": "Team Nicolas Soto", "total": 387 },
    { "team": "Team Martin", "total": 12 }
  ],
  "highlights": {
    "mostImproved": ["Marialys Ramirez 🔺+4.2", "Valentina Mateluna 🔺+1.4"],
    "biggestDeclines": ["Alejandro Portillo 🔻-5.2", "Salome Gutierrez 🔻-5.2"],
    "observations": [
      "Company total fell sharply to 1,285 IC (-16.7%), the steepest weekly drop of the period.",
      "Only one contributor (Lucia Tellez, 12.0 avg) hit the Outstanding threshold this week."
    ]
  },
  "organizationalChanges": [
    { "contributor": "Joshua Schmitz", "icGenerated": 34, "status": "Confirmed promoted (excluded from team totals)" },
    { "contributor": "Santiago Peralta", "icGenerated": 21, "status": "Confirmed resigned (excluded from team totals)" }
  ],
  "conclusion": "The operation closed Week 5 with 1,285 IC, a 16.7% decline from Week 4..."
}
```

**Fields and types:**

| Field | Type | Notes |
| --- | --- | --- |
| `metadata.cadence` | `"Weekly" \| "Daily" \| "Weekend"` | Drives the main KPI title |
| `metadata.periodLabel` | string | The date range as it appears in the report |
| `summary.status` | `"growth" \| "decline" \| "flat"` | Colors the KPI (green/red/gray) |
| `comparisonTable[].badge` | `"🔺" \| "🔻" \| "➖" \| "New"` | Colors the badge in the table |
| `organizationalChanges` | array, **optional** | Omit entirely if there were no changes this period |

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `https://ics-report-dashboard.vercel.app/admin` (or `http://localhost:3000/admin` locally).
3. Log in with the admin password.
4. Paste the JSON into the text box and click **Publicar reporte**.
5. The report appears immediately on the dashboard (`/reports/ics`).

If the JSON doesn't match the schema, the page shows an error explaining what's missing or wrong — nothing broken gets published to the dashboard.

**If it still comes out wrong:** if your Claude chat keeps drifting from the schema (renaming fields, dropping `observations`, etc.), the most reliable fix is pasting the **entire instruction block above** fresh into the conversation right before asking for that week's report, rather than relying on it as a saved/background instruction — long chat histories can cause earlier instructions to get deprioritized.

---

## 2. SF Weekly Report

Paste the block below into the Claude chat/project where you generate the Short Funnel weekly report. Claude should keep generating the usual narrative report, **and additionally** output a JSON block matching the schema below exactly, ready to paste into `/admin` (select **"SF Weekly Report"** in the report type dropdown there).

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed,
missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": string,        // e.g. "Weekly Calls Report"
    "cadence": "Weekly" | "Daily" | "Weekend",
    "periodLabel": string,       // e.g. "08/03 – 08/07"
    "benchmarkPerDay": number    // the Short Funnel/day target, e.g. 15
  },
  "summary": {
    "cdrsEvaluated": number,
    "meetingCoverageTarget": number,
    "belowCoverageTarget": number,
    "coverageRate": string        // e.g. "9.5%"
  },
  "meetingTarget": [
    { "cdr": string, "team": string, "daysEvaluated": number, "avgSfPerDay": number, "daysBelowTarget": number }
  ],
  "belowTarget": [
    { "cdr": string, "team": string, "avgSfPerDay": number, "daysBelowTarget": number }
    // no "daysEvaluated" here — matches the source report, which only
    // shows that column for the "Meeting Target" table
  ]
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- "meetingTarget" and "belowTarget" are two SEPARATE arrays (not one array
  with a status flag) — matches the two separate tables in the source report.
- Only "meetingTarget" rows include "daysEvaluated". Do not add it to
  "belowTarget" rows, and do not omit it from "meetingTarget" rows.
- "team" is a plain string like "Team 1" — use "N/A" verbatim when the
  source report shows N/A.
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

RULES:
- A CDR goes in "meetingTarget" if they meet the benchmarkPerDay average
  overall for the period (per the source report's own classification),
  otherwise "belowTarget".
- summary.cdrsEvaluated should equal meetingTarget.length + belowTarget.length.

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, summary, meetingTarget, belowTarget.
[ ] metadata includes benchmarkPerDay as a number.
[ ] meetingTarget rows have daysEvaluated; belowTarget rows do not.
[ ] summary.cdrsEvaluated matches the combined row count.

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "Weekly Calls Report",
    "cadence": "Weekly",
    "periodLabel": "08/03 – 08/07",
    "benchmarkPerDay": 15
  },
  "summary": {
    "cdrsEvaluated": 42,
    "meetingCoverageTarget": 4,
    "belowCoverageTarget": 38,
    "coverageRate": "9.5%"
  },
  "meetingTarget": [
    { "cdr": "Lucia Tellez", "team": "Team 1", "daysEvaluated": 5, "avgSfPerDay": 21.0, "daysBelowTarget": 0 }
  ],
  "belowTarget": [
    { "cdr": "Nicolas Soto", "team": "Team 1", "avgSfPerDay": 13.5, "daysBelowTarget": 2 }
  ]
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **SF Weekly Report**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/sf-weekly`.

---

## 3. Total Calls Report

Paste the block below into the Claude chat/project where you generate the Weekly Calls Report. Claude should keep generating the usual narrative report, **and additionally** output a JSON block matching the schema below exactly, ready to paste into `/admin` (select **"Total Calls Report"** in the report type dropdown there).

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed,
missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": string,        // e.g. "Weekly Calls Report"
    "cadence": "Weekly" | "Daily" | "Weekend",
    "periodLabel": string        // e.g. "08/10 – 08/16"
  },
  "summary": {
    "totalCalls": number,              // before excluding transitioned-out contributors
    "adjustedActiveCalls": number,     // after excluding them
    "totalICs": number,
    "excludedContributors": string[],  // names of contributors who transitioned out mid-period
    "excludedCalls": number            // combined calls removed by excluding them
  },
  "teams": [
    {
      "team": string,
      "totalCalls": number,
      "totalICs": number,
      "highlights": [
        { "cdr": string, "calls": number, "ics": number }
      ],
      "analysis": string           // 1-3 sentence narrative for this team
    }
  ],
  "topPerformers": [
    { "rank": number, "cdr": string, "team": string, "calls": number }
  ],
  "attentionByTeam": [
    {
      "team": string,
      "contributors": [
        {
          "cdr": string,
          "belowTargetDays": [
            { "date": string, "calls": number }   // date as it appears in the source, e.g. "11/08"
          ]
        }
      ]
    }
  ],
  "teamRanking": [
    { "rank": number, "team": string, "calls": number, "ics": number }
  ],
  "keyTakeaways": {
    "positiveTrends": string[],
    "opportunities": string[],
    "mainAttentionPoints": string[]
  },
  "executiveSummary": string      // if long, separate into 2-4 short paragraphs
                                   // using a blank line ("\n\n") between them
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- Person's name is always "cdr" — never "name" or "teammate".
- "teams" (plural, array) — each team's roster highlights go under "highlights".
- "attentionByTeam" groups contributors by "team", each with a "contributors"
  array; each contributor's underperforming days go under "belowTargetDays"
  as { "date", "calls" } pairs — never a single combined string.
- "teamRanking" is separate from "teams" — it's just rank/team/calls/ics for
  the summary ranking table, in whatever order the source ranks them (do not
  re-sort it yourself even if the raw call totals look out of order — the
  source report's own ranking logic may weigh things beyond raw calls).
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

RULES:
- "cadence" is "Weekly", "Daily", or "Weekend" based on the report period.
- Only include contributors in "topPerformers" who are ranked in the source
  report's top-performers list (typically top 10).
- "attentionByTeam" only includes contributors who had at least one day below
  the minimum-calls-per-day benchmark, and only their below-target days (not
  every day they worked).
- teams with no below-target contributors that period can be omitted from
  "attentionByTeam", or included with an empty "contributors" array.

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, summary, teams, topPerformers,
    attentionByTeam, teamRanking, keyTakeaways, executiveSummary — no others.
[ ] Every person uses "cdr", never "name" or "teammate".
[ ] Each team in "teams" has highlights (array) and analysis (string).
[ ] "attentionByTeam" nests contributors -> belowTargetDays as {date, calls}.
[ ] keyTakeaways has all three arrays: positiveTrends, opportunities,
    mainAttentionPoints — even if one is empty ([]).

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "Weekly Calls Report",
    "cadence": "Weekly",
    "periodLabel": "08/10 – 08/16"
  },
  "summary": {
    "totalCalls": 24074,
    "adjustedActiveCalls": 22069,
    "totalICs": 1273,
    "excludedContributors": ["Lucia Tellez", "Lionel Katemo", "Salome Gutierrez", "Martin Caneva", "Joaquin Zarate"],
    "excludedCalls": 1375
  },
  "teams": [
    {
      "team": "Team Angelo",
      "totalCalls": 7292,
      "totalICs": 461,
      "highlights": [
        { "cdr": "Iara Berdayes", "calls": 658, "ics": 1 },
        { "cdr": "Nicolas Soto", "calls": 644, "ics": 50 }
      ],
      "analysis": "Team Angelo posted the strongest IC total of the operation. Nicolas Soto led in conversion efficiency (50 ICs)."
    }
  ],
  "topPerformers": [
    { "rank": 1, "cdr": "Marcio Oliveira", "team": "Team Nicolas Soto", "calls": 834 },
    { "rank": 2, "cdr": "Ximena Lopez", "team": "Team Ruth", "calls": 796 }
  ],
  "attentionByTeam": [
    {
      "team": "Team Angelo",
      "contributors": [
        { "cdr": "Alejandro Portillo", "belowTargetDays": [{ "date": "11/08", "calls": 85 }, { "date": "13/08", "calls": 88 }] }
      ]
    }
  ],
  "teamRanking": [
    { "rank": 1, "team": "Team Nicolas Soto", "calls": 6951, "ics": 372 },
    { "rank": 2, "team": "Team Angelo", "calls": 7292, "ics": 461 }
  ],
  "keyTakeaways": {
    "positiveTrends": ["The active operation generated 22,069 calls and 1,273 ICs this week."],
    "opportunities": ["Team Martin's coverage remains thin, with 8 of 16 members showing zero activity this week."],
    "mainAttentionPoints": ["Jesus Castillo had a sharp mid-week drop (2 calls on 12/08) after a strong start."]
  },
  "executiveSummary": "The operation generated 24,074 calls for the week of August 10–16..."
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **Total Calls Report**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/total-calls`.

---

## 4. IC and Show Up Rate

Paste the block below into the Claude chat/project where you generate the ICS Ratio Ranking report. Claude should keep generating the usual narrative report, **and additionally** output a JSON block matching the schema below exactly, ready to paste into `/admin` (select **"IC and Show Up Rate"** in the report type dropdown there).

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed,
missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "ICS Ratio Ranking",
    "cadence": "Weekly" | "Daily" | "Weekend",
    "periodLabel": string           // e.g. "06/01 – 06/07"
  },
  "summary": {
    "description": string,          // the short line describing what this
                                     // metric measures (usually fixed text)
    "teamSnapshot": string[]        // the bullet list under "Team Snapshot"
  },
  "tiers": [
    {
      "key": "elite" | "high" | "solid" | "opportunity" | "critical",
      "label": string,               // e.g. "Elite Level"
      "rangeLabel": string,          // e.g. "90%+", "80% - 89.99%", "<60%"
      "note": string,                // the fixed descriptive note for that tier
      "cdrs": [
        { "cdr": string, "ratio": number }   // ratio as a plain number, e.g. 93.75 (not "93.75%")
      ]
    }
  ],
  "narrative": string               // the closing message paragraph(s), joined
                                     // with "\n\n" between paragraphs
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- "tiers" is ALWAYS exactly 5 entries, in this fixed order, using these exact
  "key" values:
  1. key="elite", label="Elite Level", rangeLabel="90%+"
  2. key="high", label="High Performance", rangeLabel="80% - 89.99%"
  3. key="solid", label="Solid Base", rangeLabel="70% - 79.99%"
  4. key="opportunity", label="Opportunity Area", rangeLabel="60% - 69.99%"
  5. key="critical", label="Critical Opportunity Area", rangeLabel="<60%"
- Include all 5 tiers even if a tier's "cdrs" array is empty for that period.
- "ratio" is a number (e.g. 93.75), never a string and never including "%".
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

RULES:
- Sort each tier's "cdrs" array descending by "ratio" (highest first) —
  matches how the source report lists them.
- "narrative" should combine every closing paragraph from the source report
  into one string, with "\n\n" between paragraphs.

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, summary, tiers, narrative.
[ ] tiers has exactly 5 entries with the fixed key/label/rangeLabel values above.
[ ] Every CDR's "ratio" is a plain number, not a string.
[ ] summary.teamSnapshot contains the bullet points as separate strings.

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "ICS Ratio Ranking",
    "cadence": "Weekly",
    "periodLabel": "06/01 – 06/07"
  },
  "summary": {
    "description": "This metric shows how effective you are after qualifying. This is where intention turns into action.",
    "teamSnapshot": [
      "4 CDRs achieved Elite Level performance (90%+)."
    ]
  },
  "tiers": [
    {
      "key": "elite",
      "label": "Elite Level",
      "rangeLabel": "90%+",
      "note": "Outstanding execution. These teammates consistently convert qualified opportunities into successful next steps and set the benchmark for the team.",
      "cdrs": [
        { "cdr": "Ioshua Schmitz", "ratio": 93.75 }
      ]
    }
  ],
  "narrative": "The first week of June showed excellent conversion performance across the board.\n\nLet's build on this momentum, continue sharing best practices, and maintain the consistency that drives outstanding results."
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **IC and Show Up Rate**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/ic-show-up-rate`.

---

## 5. IC Inconsistency

Paste the block below into the Claude chat/project where you generate the IC Inconsistency report. Claude should keep generating the usual narrative report, **and additionally** output a JSON block matching the schema below exactly, ready to paste into `/admin` (select **"IC Inconsistency"** in the report type dropdown there).

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed,
missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "IC Inconsistency",
    "cadence": "Daily" | "Weekend" | "Weekly",
    "periodLabel": string            // e.g. "08/13"
  },
  "contributors": [
    {
      "cdr": string,
      "biCount": number,             // IC count as reported in Power BI
      "excelCount": number,          // IC count as logged in Excel
      "issues": string[]             // one entry per discrepancy/case note,
                                      // plain sentences, no bullet markers
    }
  ],
  "narrative": string                // OPTIONAL — omit the key entirely if
                                      // there's no closing summary this period
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- Only include a contributor in "contributors" if their BI count and Excel
  count actually differ (or otherwise has a flagged disposition issue) — this
  report is a discrepancy log, not a full roster.
- "issues" entries are full sentences describing what went wrong (missing
  disposition, duplicate contact, wrong tag used instead of a disposition,
  etc.) and who it affected — write them the same way you already describe
  these cases, just as plain strings in the array.
- "biCount" and "excelCount" are plain numbers, never strings.
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, contributors, and optionally narrative.
[ ] Every contributor has cdr, biCount, excelCount (numbers), and issues (array of strings).
[ ] Only contributors with an actual BI/Excel mismatch or disposition issue are included.

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "IC Inconsistency",
    "cadence": "Daily",
    "periodLabel": "08/13"
  },
  "contributors": [
    {
      "cdr": "Luis Ramirez",
      "biCount": 18,
      "excelCount": 15,
      "issues": [
        "Doesn't reflect in Excel for Claudia Manriquez.",
        "Missing ICS disposition for Guillermo Fernandez.",
        "Marked IC twice, once in Sales Dialer and once in Just Call, for Luis Carlos Valenzuela Orci."
      ]
    }
  ]
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **IC Inconsistency**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/ic-inconsistency`.

---

## 6. Operational Complaint Analysis (CSS)

Paste the block below into the Claude chat/project where you generate the CSS Analysis Report (CDR Team). Claude should keep generating the usual narrative report, **and additionally** output a JSON block matching the schema below exactly, ready to paste into `/admin` (select **"Operational Complaint Analysis (CSS)"** in the report type dropdown there).

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed,
missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "CSS Analysis Report (CDR Team)",
    "cadence": "Weekly" | "Daily" | "Weekend",
    "periodLabel": string          // e.g. "August 6 – August 12"
  },
  "volumeSummary": {
    "totalComplaints": number,
    "avgPerDay": number,
    "daysInPeriod": number,
    "previousTotal": number,
    "previousAvgPerDay": number,
    "changePercent": number,        // e.g. 95.2 for a +95.2% w/w change
    "insight": string,
    "observation": string
  },
  "distribution": {
    "rows": [
      { "category": string, "previousShare": number, "currentShare": number, "trend": string }
    ],
    "insight": string,
    "observation": string
  },
  "secondaryCategories": {
    "rows": [
      { "category": string, "previousShare": number, "currentShare": number, "trend": string }
    ],
    "insight": string,
    "positiveFindings": string,
    "operationalConcerns": string
  },
  "ranking": {
    "rows": [
      { "rank": number, "cdr": string, "totalComplaints": number, "types": string }
    ],
    "note": string
  },
  "conclusion": {
    "volume": string,
    "structure": string,
    "positiveResults": string[],
    "operationalRisks": string[]
  }
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- "previousShare" / "currentShare" are plain numbers representing a percent,
  e.g. 48 for "48%" — never include the "%" sign, never a string.
- "trend" is the free-text trend cell exactly as written in the source report
  (e.g. "⬆ Increase", "⬇ Eliminated", "— Stable (share), but absolute count
  doubled") — keep the leading arrow/dash symbol, it drives the UI color.
- "distribution.rows" covers the main "Complaint Distribution" table;
  "secondaryCategories.rows" covers the separate "Secondary Categories
  Behavior" table — do not merge them into one array.
- "ranking.rows" is ordered by rank ascending (1 = most complaints, using
  the source report's own tie-break rules) and "types" is the full
  "Types of Complaints" cell as one string (e.g. "1 General Complaint, 1 WA
  Call Requested").
- Exclude any row explicitly marked as excluded from ranking (e.g. a "None"
  contributor placeholder) per the source report's standing rules — note why
  in "ranking.note" if relevant.
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, volumeSummary, distribution, secondaryCategories, ranking, conclusion.
[ ] Every previousShare/currentShare is a plain number, no "%" sign.
[ ] ranking.rows is sorted by rank ascending and excludes any explicitly-excluded contributor.
[ ] conclusion.positiveResults and conclusion.operationalRisks are arrays of full sentences, not a single string.

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "CSS Analysis Report (CDR Team)",
    "cadence": "Weekly",
    "periodLabel": "August 6 – August 12"
  },
  "volumeSummary": {
    "totalComplaints": 41,
    "avgPerDay": 5.9,
    "daysInPeriod": 7,
    "previousTotal": 21,
    "previousAvgPerDay": 3.0,
    "changePercent": 95.2,
    "insight": "Previous week total: 21 complaints...",
    "observation": "Complaint volume nearly doubled this week..."
  },
  "distribution": {
    "rows": [
      { "category": "WA Call Requested", "previousShare": 48, "currentShare": 49, "trend": "— Stable (share), but absolute count doubled" }
    ],
    "insight": "WA Call Requested held its share...",
    "observation": "While several operational categories improved..."
  },
  "secondaryCategories": {
    "rows": [
      { "category": "Unq PC - Nurturing", "previousShare": 5, "currentShare": 15, "trend": "⬆ Significant increase" }
    ],
    "insight": "Unq PC - Nurturing tripled its share...",
    "positiveFindings": "No Correct Information or Bad Review Social Media cases were reported...",
    "operationalConcerns": "The Unq PC - Nurturing increase is spread across multiple CDRs..."
  },
  "ranking": {
    "rows": [
      { "rank": 1, "cdr": "Laura Bracalenti", "totalComplaints": 4, "types": "1 General Complaint, 1 WA Call Requested, 1 Late Call / Early Call, 1 Unq PC - Unq Nurturing" }
    ],
    "note": "Within the 4-complaint tier, Laura Bracalenti ranks first due to..."
  },
  "conclusion": {
    "volume": "Complaint volume increased sharply...",
    "structure": "WA Call Requested remained the dominant category...",
    "positiveResults": ["Assistance requests fully eliminated (14% → 0%)."],
    "operationalRisks": ["Overall complaint volume nearly doubled, the primary concern this week."]
  }
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **Operational Complaint Analysis (CSS)**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/operational-complaints`.

---

## 7. CL Case Review

Unlike the other reports, this one isn't a narrative weekly report you already generate — it's built directly from the raw "CL and Setter Case Review (Report Control)" CSV export (columns: Date, Sender, Subject, Description, CDR, TL, "Type of complain", "Column1"=category, Year, Month, Day, "Qualification Sub-Issue"). Paste the block below into any Claude chat along with that CSV whenever you have a fresh export, and it will convert it into the exact JSON the dashboard expects, ready to paste into `/admin` (select **"CL Case Review"** in the report type dropdown there).

### Instruction to paste into your Claude chat (attach the CSV export with it)

```
Convert the attached CSV export into a JSON object that matches this schema EXACTLY.
This is a strict data contract — an automated system parses this JSON and will reject
it if any key is renamed, missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "CL Case Review",
    "cadence": "Daily",              // fixed placeholder — this report has no real
                                      // cadence, but the field is required
    "periodLabel": string            // "MM/DD – MM/DD" spanning the earliest to
                                      // latest Date in the CSV
  },
  "cases": [
    {
      "date": string,                // ISO "YYYY-MM-DD", converted from the CSV's
                                      // "M/D/YYYY" Date column
      "datetime": string,            // "YYYY-MM-DD 00:00" (just date + " 00:00")
      "sender": string,               // CSV "Sender", whitespace/newlines collapsed
      "subject": string,              // CSV "Subject", whitespace/newlines collapsed
      "description": string,          // CSV "Description", whitespace/newlines collapsed
      "cdr": string,                  // CSV "CDR"
      "tl": string,                   // CSV "TL"
      "type": string,                 // CSV "Type of complain"
      "category": string,             // CSV "Column1"
      "year": number,                 // parsed from the Date column
      "month": number,                // parsed from the Date column (1-12)
      "day": number,                  // parsed from the Date column
      "link": string                  // see link extraction rule below
    }
  ]
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- Every field in "cases" is required (use "" for a genuinely empty text field —
  never omit the key).
- "cadence" is always the literal string "Daily" for this report.
- Ignore the CSV's "Qualification Sub-Issue" column — it isn't part of this schema.
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

LINK EXTRACTION RULE:
- Search the combined "subject" + " " + "description" text for any http(s) URLs.
- If more than one URL is present, prefer a pipedrive.com URL over any other
  (e.g. a graph.microsoft.com Teams attachment URL) — the Pipedrive link is the
  actually-useful record link.
- If no URL is found in the text, use "".
- Strip trailing punctuation from URLs (e.g. a trailing "." or ")").

ROW HANDLING:
- Collapse all whitespace/newlines in subject/description to single spaces and trim.
- Skip (silently drop) any row missing a Date or Sender, or whose Date can't be
  parsed as M/D/YYYY — don't fail the whole conversion over one bad row.

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, cases.
[ ] Every case has all 13 fields listed above, with the correct types.
[ ] Links prefer pipedrive.com when multiple URLs are present in a case's text.
[ ] periodLabel spans the earliest to latest date actually present in "cases".

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "CL Case Review",
    "cadence": "Daily",
    "periodLabel": "06/01 – 08/20"
  },
  "cases": [
    {
      "date": "2026-06-01",
      "datetime": "2026-06-01 00:00",
      "sender": "Barbara Kloss",
      "subject": "No case?",
      "description": "Hi team, I have this PC with two notes the same day at the same time from different CDRs...",
      "cdr": "Diego Brandan",
      "tl": "Ruth",
      "type": "CRM/System Issue",
      "category": "System Error",
      "year": 2026,
      "month": 6,
      "day": 1,
      "link": "https://colombohurd.pipedrive.com/activities/list/user/24824722?selected=2008886&tab=person"
    }
  ]
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **CL Case Review**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/cl-case-review`.

Since the source export has no stable per-row ID, each publish sends the **full current case list** — the newest publish simply replaces what the dashboard shows.

---

## 8. Weekend Report

Paste the block below into the Claude chat/project where you generate the Weekend IC Report. Claude should keep generating the usual narrative report, **and additionally** output a JSON block matching the schema below exactly, ready to paste into `/admin` (select **"Weekend Report"** in the report type dropdown there).

### Instruction to paste into your Claude chat

```
In addition to the narrative report you always generate, output a JSON block
that matches the schema below EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed,
missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": string,        // e.g. "Weekend IC Report"
    "cadence": "Weekend",
    "periodLabel": string,       // e.g. "08/15 – 08/16"
    "days": string[]             // the weekend's two calendar dates, e.g. ["15/08", "16/08"]
                                  // — used as the attention-table column headers (IC 15, IC 16)
  },
  "summary": {
    "totalICs": number,
    "benchmarkPerDay": number,   // e.g. 10
    "leadingTeam": string        // e.g. "Team Nicolas Soto"
  },
  "teams": [
    {
      "team": string,
      "totalICs": number,
      "highlights": [
        { "cdr": string, "ics": number }
      ],
      "analysis": string           // 1-3 sentence narrative for this team
    }
  ],
  "topPerformers": [
    { "rank": number, "cdr": string, "team": string, "ics": number }
  ],
  "attentionByTeam": [
    {
      "team": string,
      "contributors": [
        {
          "cdr": string,
          "days": [
            { "date": string, "ics": number | null }
            // one entry per date in metadata.days, SAME ORDER for every
            // contributor. Use null (not 0, not "—") when they didn't work
            // that day.
          ]
        }
      ]
    }
  ],
  "teamRanking": [
    { "rank": number, "team": string, "ics": number }
  ],
  "keyTakeaways": {
    "positiveTrends": string[],
    "opportunities": string[],
    "mainAttentionPoints": string[]
  },
  "executiveSummary": string      // if long, separate into 2-4 short paragraphs
                                   // using a blank line ("\n\n") between them
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- Person's name is always "cdr" — never "name" or "teammate".
- "cadence" is always the literal string "Weekend" for this report.
- metadata.days is an array of the two (or more) weekend dates as they
  appear in the source, e.g. "15/08" — not full dates, not day names.
- attentionByTeam's per-contributor "days" array must have the SAME LENGTH
  and SAME ORDER as metadata.days, one entry per date, using "date" + "ics".
  A day the contributor didn't work is "ics": null — never omit the entry
  or use 0 (0 means they worked and produced zero; null means no shift).
- "teamRanking" is separate from "teams" — just rank/team/ics for the
  summary ranking table.
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

RULES:
- attentionByTeam includes the full roster shown in the source's
  "Contributors Requiring Attention" table for each team — this table in
  the source already shows every tracked contributor's day-by-day ICs
  (not just below-benchmark ones), so mirror it as-is.
- Only include contributors in "topPerformers" who are ranked in the
  source's top-performers list.

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, summary, teams, topPerformers,
    attentionByTeam, teamRanking, keyTakeaways, executiveSummary — no others.
[ ] metadata.days has one short date string per day of the weekend.
[ ] Every person uses "cdr", never "name" or "teammate".
[ ] Every contributor's "days" array matches metadata.days in length/order,
    using null (not 0 or "—") for days not worked.
[ ] keyTakeaways has all three arrays: positiveTrends, opportunities,
    mainAttentionPoints — even if one is empty ([]).

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example)

```json
{
  "metadata": {
    "reportType": "Weekend IC Report",
    "cadence": "Weekend",
    "periodLabel": "08/15 – 08/16",
    "days": ["15/08", "16/08"]
  },
  "summary": {
    "totalICs": 162,
    "benchmarkPerDay": 10,
    "leadingTeam": "Team Nicolas Soto"
  },
  "teams": [
    {
      "team": "Team Angelo",
      "totalICs": 56,
      "highlights": [
        { "cdr": "Juan Pablo Gutierrez", "ics": 15 },
        { "cdr": "Martina Nasif", "ics": 14 }
      ],
      "analysis": "Juan Pablo Gutierrez was the only contributor on the team to clear the 10-ICs/day benchmark."
    }
  ],
  "topPerformers": [
    { "rank": 1, "cdr": "Juan Pablo Gutierrez", "team": "Team Angelo", "ics": 15 },
    { "rank": 2, "cdr": "Martina Nasif", "team": "Team Angelo", "ics": 14 }
  ],
  "attentionByTeam": [
    {
      "team": "Team Angelo",
      "contributors": [
        { "cdr": "Martina Nasif", "days": [{ "date": "15/08", "ics": 10 }, { "date": "16/08", "ics": 4 }] },
        { "cdr": "Iara Berdayes", "days": [{ "date": "15/08", "ics": null }, { "date": "16/08", "ics": 1 }] }
      ]
    }
  ],
  "teamRanking": [
    { "rank": 1, "team": "Team Nicolas Soto", "ics": 59 },
    { "rank": 2, "team": "Team Angelo", "ics": 56 }
  ],
  "keyTakeaways": {
    "positiveTrends": ["The active operation generated 162 ICs during the weekend."],
    "opportunities": ["Team Martin's coverage remains thin — only 2 of 16 current members show activity this weekend."],
    "mainAttentionPoints": ["Ximena Lopez had a sharp swing from 2 ICs Saturday to 9 Sunday."]
  },
  "executiveSummary": "Under the updated team roster, the weekend of August 15–16 closed with 162 active ICs..."
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **Weekend Report**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/weekend-report`.

---

## 9. CDR Conversion Tracker

Unlike most of the other reports, this one isn't built from a narrative report you already
generate — it's computed directly from three raw Power BI pivot exports for the week, each
filtered to the same date range: **Full Data** (all sources — "Deep Analysis"), **Short Funnel**,
and **Campaigns**. Paste the block below into any Claude chat along with those three files (as
`.xlsx` or pasted as tables) whenever a new week closes, and it will compute the ranking and
output the exact JSON the dashboard expects, ready to paste into `/admin` (select
**"CDR Conversion Tracker"** in the report type dropdown there).

### Instruction to paste into your Claude chat (attach the three exports with it)

```
Convert the attached three Power BI exports (Full Data, Short Funnel, Campaigns — same date
range) into a JSON object matching this schema EXACTLY. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed, missing, or
restructured.

Each export is a pivot with columns: Team, Teammate, Total Calls, Unique Calls, Answered Calls,
Answered on Unique, Unqualified PCs, Unqualified on Answered, Qualified PCs, Qualified on
Answered, ICS Code, ICS on Qualified — with "Team N" subtotal rows above each team's roster.
"Qualified PCs" and "ICS Code" (the IC count) are the two numbers you need from each file, per
teammate.

CALCULATION RULES (apply in this exact order):

1. For every CDR that appears in the Full Data export, look up their Total Calls, Qualified PCs,
   and ICS Code in that same export (this gives "Overall"), then look them up again in the Short
   Funnel export (gives "SF") and the Campaigns export (gives "Camp"). If a CDR has no row in the
   SF or Campaigns file, their Total Calls, Qualified PCs, and ICS Code for that funnel are 0.
   Total Calls is the raw call-volume context (calls made before any qualification) — it isn't
   used in any calculation below, it's shown alongside each percentage so a 100% conversion on a
   handful of calls doesn't read the same as 100% on a large, sustained volume.
2. Compute each of the three conversion percentages as ICS Code ÷ Qualified PCs × 100, rounded to
   2 decimals. If Qualified PCs is 0, the percentage is 0.
3. sfThreshold = the average Qualified PCs (Short Funnel) across CDRs who have Qualified PCs > 0
   in the Short Funnel export — EXCLUDE CDRs with 0 Qualified PCs in that file from the average.
   Round to 1 decimal.
4. campThreshold = the same calculation, but on the Campaigns export.
5. A CDR is "eligible" (qualifies for the ranking) only if their Qualified PCs (SF) >= sfThreshold
   AND their Qualified PCs (Camp) >= campThreshold — both funnels, regardless of how high their
   conversion rate is.
6. status:
   - "70club" if eligible AND overallPct >= 70
   - "eligible" if eligible AND overallPct < 70
   - "below-threshold" if not eligible (failed the volume bar in at least one funnel)
7. Every CDR that appears in the Full Data export is included in "cdrs" — publish everyone, not
   just those who qualify. Sort "cdrs" descending by overallPct.
8. "team" is the CDR's current team name (Titans / Lightyear / The Booking Machines / Academia —
   map from "Team 1"/"Team 2"/"Team 3"/"Team 4" using the current roster; ask if a Team N mapping
   is unclear or has changed).

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "CDR Conversion Tracker",
    "cadence": "Weekly",
    "periodLabel": string          // e.g. "09/14 – 09/20"
  },
  "methodology": {
    "sfThreshold": number,          // from rule 3 above
    "campThreshold": number,        // from rule 4 above
    "sfThresholdBasis": string,     // one sentence describing rule 3
    "campThresholdBasis": string,   // one sentence describing rule 4
    "note": string                  // one paragraph explaining the dual-funnel volume filter
                                     // and why (avoids small-sample outliers like 8/8 = 100%)
  },
  "summary": {
    "totalEvaluated": number,       // cdrs.length
    "clubCount": number,            // count of status === "70club"
    "eligibleCount": number,        // count of status === "eligible"
    "belowThresholdCount": number   // count of status === "below-threshold"
  },
  "cdrs": [
    {
      "cdr": string,
      "team": string,
      "totalCallsOverall": number,
      "qualifiedPCsOverall": number,
      "icsOverall": number,
      "overallPct": number,
      "totalCallsSF": number,
      "qualifiedPCsSF": number,
      "icsSF": number,
      "sfPct": number,
      "totalCallsCamp": number,
      "qualifiedPCsCamp": number,
      "icsCamp": number,
      "campPct": number,
      "status": "70club" | "eligible" | "below-threshold"
    }
  ],
  "observations": string[]          // 3-5 bullet-point sentences on this week's notable movers,
                                     // the Club member(s), and anything data-quality-worthy
                                     // (e.g. CDRs with a high % but 0 volume in one funnel)
}

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- "cadence" is always the literal string "Weekly" for this report.
- Every numeric field is a plain number, never a string, never including "%".
- "status" is one of exactly three literal strings: "70club", "eligible", "below-threshold".
- Do not add a top-level "id" field — the system assigns that.
- Do not wrap the object in extra keys like "report" or "data".

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly: metadata, methodology, summary, cdrs, observations.
[ ] summary counts match the actual status breakdown in cdrs.
[ ] sfThreshold/campThreshold were computed excluding zero-Qualified-PCs CDRs from the average.
[ ] Every CDR from the Full Data export appears in cdrs, sorted descending by overallPct.
[ ] status is set purely by the eligibility + 70% rule above — not by eyeballing the percentage.
[ ] Every CDR has all three totalCalls* fields (Overall/SF/Camp) — this is raw "Total Calls" from
    each export's own column, not derived from Qualified PCs or ICs.

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real example — week of 09/14–09/20)

```json
{
  "metadata": {
    "reportType": "CDR Conversion Tracker",
    "cadence": "Weekly",
    "periodLabel": "09/14 – 09/20"
  },
  "methodology": {
    "sfThreshold": 33.1,
    "campThreshold": 11.4,
    "sfThresholdBasis": "Average Qualified PCs among CDRs with Short Funnel activity this week (zero-activity CDRs excluded).",
    "campThresholdBasis": "Average Qualified PCs among CDRs with Campaigns activity this week (zero-activity CDRs excluded).",
    "note": "A CDR only qualifies for the ranking if their Qualified PCs meet or exceed both thresholds — Short Funnel AND Campaigns — regardless of how high their conversion rate is. This prevents small-sample outliers (e.g. 8 Qualified PCs / 8 ICs = 100%) from outranking sustained performance on a much larger base."
  },
  "summary": {
    "totalEvaluated": 60,
    "clubCount": 1,
    "eligibleCount": 2,
    "belowThresholdCount": 57
  },
  "cdrs": [
    {
      "cdr": "Rodrigo Polo",
      "team": "The Booking Machines",
      "totalCallsOverall": 554,
      "qualifiedPCsOverall": 14,
      "icsOverall": 14,
      "overallPct": 100.0,
      "totalCallsSF": 71,
      "qualifiedPCsSF": 14,
      "icsSF": 14,
      "sfPct": 100.0,
      "totalCallsCamp": 483,
      "qualifiedPCsCamp": 0,
      "icsCamp": 0,
      "campPct": 0.0,
      "status": "below-threshold"
    },
    {
      "cdr": "Nicolas Soto",
      "team": "Titans",
      "totalCallsOverall": 752,
      "qualifiedPCsOverall": 94,
      "icsOverall": 72,
      "overallPct": 76.6,
      "totalCallsSF": 382,
      "qualifiedPCsSF": 76,
      "icsSF": 62,
      "sfPct": 81.58,
      "totalCallsCamp": 370,
      "qualifiedPCsCamp": 18,
      "icsCamp": 10,
      "campPct": 55.56,
      "status": "70club"
    }
  ],
  "observations": [
    "Only Nicolas Soto (Titans) cleared both volume thresholds and reached 70%+ overall this week (76.6%) — the sole member of The 70% Club.",
    "Several CDRs posted very high overall percentages but had 0 Qualified PCs in Campaigns this week — exactly the small/one-sided sample the volume filter is designed to screen out."
  ]
}
```

### Publishing it

1. Copy the full JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **CDR Conversion Tracker**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/conversion-tracker`.

### How the week-over-week trend works

Unlike some other reports, this JSON does **not** include the previous week's percentage per CDR
— the dashboard computes the trend itself, by matching each CDR's name against the immediately
prior published report for this same report type. For that matching to work, **spell each CDR's
name exactly the same way every week** — if a name changes (e.g. a legal name correction in the
CRM), that CDR will show as "New" that week instead of a trend, since the dashboard can't tell
it's the same person under a different string.

The first week ever published has nothing to compare against, so every CDR shows "—" for the
trend column until a second week is published.

---

## 10. CDR Turnover Report

Unlike the weekly reports, this one isn't published on a schedule — it's a running log you update
**as CDR changes happen** (an offboarding, a resignation, or a promotion to any role), along with
the reason behind each exit. There's no source export to convert, and **each publish contains only
the new event(s)**: the dashboard merges every publish into one log, so you never resend (or even
look at) the existing list. This is the opposite of [CL Case Review](#7-cl-case-review), which still needs the full list every time.

This report keeps an accurate, dated record of **what happened** and why. Leadership's monthly
goals (6 promotions and 3 exits — offboarded + quit — per month, from October 2026) are shown on
the dashboard next to the counts as "N of goal"; they live in `lib/turnoverUtils.ts`
(`MONTHLY_GOALS`), not in this JSON, so the JSON you generate never needs to include them.

### Instruction to paste into your Claude chat

```
Convert the new CDR change(s) below into a CDR Turnover Report JSON that contains ONLY those
events — do not include any previously logged events. This is a strict data contract — an
automated system parses this JSON and will reject it if any key is renamed, missing, or
restructured.

New change(s):
<paste the CDR name(s), team, outcome, date and reason here — a pasted spreadsheet row is fine>

SCHEMA (use these exact keys, nesting, and types):

{
  "events": [
    {
      "cdr": string,
      "team": string,                // Titans | Lightyear | The Booking Machines | Academia
      "outcome": string,              // "Offboarded" | "Quit" | "Promoted to <role>"
                                      // e.g. "Promoted to CL", "Promoted to TL"
      "date": string,                 // ISO "YYYY-MM-DD" — when the outcome took effect
      "startDate": string,            // OPTIONAL, ISO "YYYY-MM-DD" — when the CDR started, if known
      "note": string,                 // OPTIONAL but strongly encouraged for "Offboarded" and
                                      // "Quit": a concise reason (e.g. "Bad performance",
                                      // "Found a better job opportunity", "Studies")
      "reasonCategory": string,       // OPTIONAL but strongly encouraged for "Offboarded" and
                                      // "Quit": a SHORT label used to group reasons in the
                                      // quarterly summary, e.g. "Better job opportunity",
                                      // "Studies", "Personal family issues", "Bad performance".
                                      // Reuse the exact same label for the same kind of reason.
      "remove": boolean               // OPTIONAL, only to delete a previously logged event (see
                                      // CORRECTIONS below). A removal needs just cdr + outcome.
    }
  ]
}

CORRECTIONS (only when the user says an already-logged event was wrong):
- Fix a date, team, reason or start date: send the event again with the same "cdr" and the same
  "outcome" and the corrected fields. The newest publish for that cdr + outcome wins.
- Delete an event that should not be in the log: send { "cdr": "...", "outcome": "...", "remove": true }.
- Change the outcome itself (e.g. "Promoted to TL" -> "Promoted to Operations", or "Offboarded" ->
  "Quit"): send one removal for the old outcome plus the new event, in the same JSON.

TEAM RENAME — "Ruth" team is now "Valentina" team: for any data dated on or after 2026-08-24
(Valentina took over Ruth's team), use "Team Valentina" (case review: "tl": "Valentina"). Data dated
before 2026-08-24 keeps "Team Ruth" / "Ruth". Never mix both names inside the same report period.

CRITICAL — exact key names, do not substitute:
- The only top-level key is "events". Do NOT add "metadata", "periodLabel" or "cadence" — the system
  fills those in. Do not add a top-level "id" and do not wrap the object in "report" or "data".
- "outcome" is "Offboarded" (involuntary exits, including fired for bad performance), "Quit"
  (voluntary resignations), or "Promoted to <role>" with the exact destination role spelled out
  ("Promoted to CL", "Promoted to TL", "Promoted to Operations", "Promoted to Support
  Specialist", ...). Never use "Promoted to CL" for a promotion to a different role.
- For every "Offboarded" and "Quit" event, include a short "note" with the reason when it is known
  (keep it to one or two sentences; no names of other people, no dates already in "date").
- "reasonCategory" is a short, consistent label (same wording every time for the same reason) —
  the quarterly summary counts exits by this label, falling back to "note" when it is missing.
- Spell each CDR's name exactly as it appears in the spreadsheet, every time: corrections and
  removals match on the name (case-insensitive) plus the outcome.

Before you respond, verify your JSON against this checklist:
[ ] The only top-level key is "events", and it lists ONLY the new/corrected/removed events.
[ ] Every event's "outcome" is "Offboarded", "Quit", or "Promoted to <role>".
[ ] Every "Offboarded" and "Quit" event has a "note" and a short "reasonCategory", if the reason is known.
[ ] Dates are ISO "YYYY-MM-DD".

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

### Reference schema (real examples)

One new promotion:

```json
{
  "events": [
    { "cdr": "Laura Bracalenti", "team": "Lightyear", "outcome": "Promoted to CL", "date": "2026-10-16", "startDate": "2026-05-05" }
  ]
}
```

A resignation with its reason:

```json
{
  "events": [
    { "cdr": "Camila Abran", "team": "Academia", "outcome": "Quit", "date": "2026-09-30", "startDate": "2026-08-31", "note": "Personal family issues", "reasonCategory": "Personal family issues" }
  ]
}
```

A correction (new date for an event already logged) plus a removal:

```json
{
  "events": [
    { "cdr": "Florencia Santos", "team": "Titans", "outcome": "Promoted to CL", "date": "2026-10-16", "startDate": "2026-05-05" },
    { "cdr": "Patricia Gomez", "outcome": "Quit", "remove": true }
  ]
}
```

### Publishing it

1. Copy the JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **CDR Turnover Report**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/cdr-turnover`.

### How the log is assembled

The dashboard rebuilds the log from every publish, oldest first, so publishing is just "append":

- An events-only JSON (like the ones above) is an **additive** publish: new events are added on top
  of the current log.
- Same CDR + same outcome as an existing event → the newest publish replaces it (that's how a
  correction works, instead of creating a duplicate). `"remove": true` deletes it.
- The period label ("MM/DD – MM/DD") is computed from the events — never write it yourself.
- **Older publishes keep working.** A JSON that still has the old `metadata` block plus the
  complete event list is treated as a full reset (everything before it is replaced by that list),
  so use that form only if you ever need to rebuild the whole log from scratch.

---

## 12. CDR Scorecard

This report turns the **CDR Scorecard workbook** (`01 - CDR Scorecard.xlsx`) into a snapshot of how
each team lead is reviewing their CDRs' calls: coverage per lead, reviews per week, and which CDRs
are overdue. Publish a new snapshot whenever you want the dashboard refreshed (weekly is typical).
The dashboard computes every ranking itself, so the JSON only carries the raw per-CDR rows and the
weekly counts.

The workbook has a `DASHBOARD` sheet (one row per CDR: last review date, reviews logged, days since
last review, status, team leader), one sheet per CDR (one row per reviewed call, with the date in
column A), and a `Distribuition` sheet (CDR → team → team lead). Attach the workbook (or a PDF/CSV
export of those sheets) to the chat together with the prompt below.

---

### Instruction to paste into your Claude chat

```
Convert the attached CDR Scorecard workbook into a CDR Scorecard JSON. This is a strict data
contract — an automated system parses this JSON and will reject it if any key is renamed, missing,
or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "CDR Scorecard",
    "cadence": "Weekly",
    "periodLabel": string              // "MM/DD – MM/DD": the Monday–Sunday week of "asOf"
  },
  "asOf": string,                      // ISO "YYYY-MM-DD" — the date the workbook was read
  "cdrs": [
    {
      "cdr": string,                   // full name; see NAMES below
      "teamLead": string,              // "Angelo" | "Valentina" | "Nicolas Soto" | "Martin"
      "callsReviewed": number,         // total reviews logged for this CDR (DASHBOARD "Calls reviewed")
      "lastReviewed": string,          // OPTIONAL, ISO date of the latest review; omit if never reviewed
      "daysSinceReview": number,       // OPTIONAL, days between lastReviewed and "asOf"; omit if never reviewed
      "status": string                 // "Up to date" | "Outdated" | "Not reviewed" — copied from DASHBOARD
    }
  ],
  "weeks": [                           // the last 8 Monday–Sunday weeks, OLDEST FIRST; the last one is the
    {                                  // current week (still in progress)
      "label": string,                 // "MM/DD – MM/DD"
      "byLead": [
        { "teamLead": string, "calls": number }   // one entry per team lead, 0 when none
      ]
    }
  ]
}

RULES:
- Include only CDRs listed under a team lead on the DASHBOARD sheet (Valentina, Nicolas Soto, Angelo,
  Team 4). Skip the "NO TEAM" group (former CDRs).
- "Team 4" is led by Martin: write "teamLead": "Martin". The other three use their first name.
- "callsReviewed", "status", "lastReviewed" and "daysSinceReview" come straight from the DASHBOARD
  sheet — do not recalculate them. Convert Excel date serials to ISO dates.
- NAMES: the DASHBOARD sheet often has only a first name ("Jesus"). Use the full name from the
  `Distribuition` sheet when exactly one entry matches; otherwise keep the DASHBOARD name as is.
  Never invent a surname.
- "weeks": count each row of every CDR's own sheet (column A, "Date of call reviewed") in the
  Monday–Sunday week it falls in, and add it to that CDR's team lead. Ignore blank or non-date rows.
  The sum over all weeks can be lower than the sum of "callsReviewed" (older reviews).
- Do not add keys that are not in the schema (no recovered-CDR counts, missed dispositions, etc.).

Before you respond, verify your JSON against this checklist:
[ ] Top-level keys are exactly metadata, asOf, cdrs, weeks.
[ ] No CDR from the "NO TEAM" group is included.
[ ] Every "status" is "Up to date", "Outdated", or "Not reviewed".
[ ] A CDR with callsReviewed 0 has no lastReviewed / daysSinceReview.
[ ] "weeks" has 8 entries, oldest first, each with one byLead entry per team lead.
[ ] Dates are ISO "YYYY-MM-DD"; labels are "MM/DD – MM/DD".

Output ONLY a single fenced JSON code block. No explanation before or after it.
```

---

### Reference schema (excerpt)

```json
{
  "metadata": { "reportType": "CDR Scorecard", "cadence": "Weekly", "periodLabel": "11/09 – 11/15" },
  "asOf": "2026-11-13",
  "cdrs": [
    { "cdr": "Jesus Castillo", "teamLead": "Valentina", "callsReviewed": 14, "status": "Up to date", "lastReviewed": "2026-10-22", "daysSinceReview": 22 },
    { "cdr": "Alicia Romano", "teamLead": "Valentina", "callsReviewed": 0, "status": "Not reviewed" }
  ],
  "weeks": [
    {
      "label": "11/02 – 11/08",
      "byLead": [
        { "teamLead": "Angelo", "calls": 2 },
        { "teamLead": "Valentina", "calls": 5 },
        { "teamLead": "Nicolas Soto", "calls": 7 },
        { "teamLead": "Martin", "calls": 12 }
      ]
    }
  ]
}
```

### Publishing it

1. Copy the JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **CDR Scorecard**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/cdr-scorecard`. Each publish is a new snapshot; the period
   selector in the header switches between them.

### What the dashboard shows

- **Team Lead Management:** each lead ranked by *coverage* — the share of their CDRs with at least
  one review logged — plus up-to-date share, never-reviewed CDRs, reviews logged, reviews in the
  last full week, and the average per week.
- **Call Reviews per Week:** the 8 weeks, by team lead.
- **CDR Review Status:** every CDR, filterable by team lead and status, never-reviewed first.

---

## 13. CDR Attendance

This report answers: **which team attends the CDR meetings the least?** The meetings are held twice a
week (Tuesday and Friday). After each one, export the **Zoom participants report** (the CSV named
`participants_<meeting id>_<date>.csv`) and give it to Claude together with the prompt below. One
meeting = one JSON = one publish; the dashboard stacks every published meeting and computes the
rankings itself, so the JSON only carries minutes per CDR.

Publishing the same meeting date twice replaces the earlier one (the newest publish wins), so a
corrected JSON can simply be published again.

**Keep the roster current.** Attendance is measured against the list of active CDRs, because the Zoom
file only shows who joined, not who was missing. Update the ROSTER block below whenever someone is
promoted, leaves, or joins (the team-distribution list is the source; the `Distribuition` sheet of the CDR
Scorecard workbook also keeps people who already left, so don't copy it blindly). A stale roster makes a team look
like it attends less than it really does.

---

### Instruction to paste into your Claude chat

```
Convert the attached Zoom participants CSV into a CDR Attendance JSON. This is a strict data contract
— an automated system parses this JSON and will reject it if any key is renamed, missing, or
restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "CDR Attendance",
    "cadence": "Weekly",
    "periodLabel": string              // "MM/DD" of the meeting
  },
  "meeting": {
    "date": string,                    // ISO "YYYY-MM-DD" of the meeting
    "start": string,                   // "HH:mm" 24h — see MEETING WINDOW
    "end": string,                     // "HH:mm" 24h — see MEETING WINDOW
    "durationMinutes": number          // end minus start, in minutes
  },
  "records": [
    {
      "cdr": string,                   // the ROSTER spelling, not the Zoom display name
      "teamLead": string,              // "Angelo" | "Valentina" | "Nicolas Soto" | "Martin"
      "minutes": number,               // whole minutes the CDR was in the meeting window; 0 if absent
      "excused": boolean               // OPTIONAL: true ONLY when the CDR was not there AND could not be, see EXCUSED
    }
  ]
}

MEETING WINDOW:
- The CDRs sit in the Zoom waiting room until the host admits them. Time in the waiting room is NOT
  attendance (rows with "In waiting room" = Yes only count as waiting).
- start = the moment the bulk of the CDRs were admitted (the many rows that switch from the waiting
  room to the meeting at almost the same second). end = the moment the bulk of them left.
- Round both to the minute. If the CSV makes the window unclear, ask me before answering.
- "minutes" is measured only inside [start, end]. Anything before start or after end is ignored.

EXCUSED (schedule):
- Each ROSTER line has the CDR's work days and shift (EST). The meetings are Tuesday and Friday,
  13:00-14:00 EST, so check the weekday of "meeting.date" against the CDR's days ("Friday - Tuesday"
  wraps over the weekend; "Monday - Thursday +" means no Friday, the "+" is a weekend day).
- Set "excused": true when the CDR did NOT attend (under 95% of the window) AND that weekday is a day
  off for them, or the meeting window falls outside their shift that day. Omit "excused" otherwise.
- A CDR who attended on a day off is just present: no "excused". Breaks and lunch are never a reason.
- The dashboard leaves excused CDRs out of the attendance %, so do not mark someone who simply missed
  a meeting they were scheduled to work.

HOW TO COUNT MINUTES:
1. Ignore bots and note-takers: any participant whose name contains "Notetaker", "notetaker" or
   "Fireflies". A bot joined for a person does NOT count as that person attending.
2. A person can have several rows (they left and rejoined, or were admitted from the waiting room).
   Merge the rows of the same person (same email; if no email, same name) and take the UNION of their
   time inside the window, so overlapping or back-to-back rows are not double counted.
3. Match Zoom people to the ROSTER by email and name, ignoring accents and capitalization. Zoom names
   can be shorter, longer, or in another style than the roster ("MOTUNRAYO" with mbamgbose@... is
   Motunrayo Bamgbose; "Lucas Da Silva" is Lucas DaSilva). Guests with no email are matched by name.
4. Include EVERY CDR in the ROSTER in "records": the ones that joined with their minutes, the ones that
   never joined with 0.
5. Do NOT include people who are not in the ROSTER (team leads, management, Clients Liaisons, bots).
   Never invent a CDR. If a Zoom name could be two roster CDRs, or you are not sure, ask me.

OUTPUT:
- Output ONLY the JSON block, then, below it, a short list of: the window you used, Zoom participants
  you could not match to the roster, ROSTER CDRs with 0 minutes that you did NOT mark excused, and the
  ones you marked excused, so I can double check them.

ROSTER (active CDRs by team, with "days | shift in EST"):

Team Valentina (The Booking Machines):
  Araceli Pinget | Monday - Thursday + | 12:00 PM - 8:30 PM
  Dayana Jaramillo | Monday - Thursday + | 11:00 AM - 7:30 PM
  Diego Brandan | Tuesday - Saturday | 11:00 AM - 7:30 PM
  Florencia Barria | Wednesday - Sunday | 9:00 AM - 5:30 PM
  Javier Garcia | Friday - Tuesday | Tuesday & Friday 7:30 AM - 3:00 PM
  Jesus Castillo | Tuesday - Saturday | 12:00 PM - 8:30 PM
  Kevin Perez | Friday - Tuesday | 12:00 PM - 8:30 PM
  Lucas DaSilva | Monday - Friday | 11:00 AM - 7:30 PM
  Luis Gonzalez | Wednesday - Sunday | 9:00 AM - 5:30 PM
  Marcos Villa | Tuesday - Saturday | Tue 12:30 PM - 9:00 PM; Wed 1:00 PM - 9:30 PM; Thu-Sat 12:00 PM - 8:30 PM
  Milena Ferreira | Wednesday - Sunday | 9:00 AM - 5:30 PM
  Pedro Moreno | Monday - Friday | 7:00 AM - 3:30 PM
  Renee Castillo | Monday - Friday | 9:00 AM - 5:30 PM
  Stefanny Navarro | Monday - Friday | 12:00 PM - 8:30 PM
  Ximena Lopez | Friday - Tuesday | 12:00 PM - 8:30 PM

Team Nicolas Soto (Lightyear):
  Angel Fuquen | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Ayelen Mannucci | Monday - Thursday + Saturday | 6:00 AM - 2:30 PM
  Emma Donnewald | Tuesday - Saturday | 9:00 AM - 5:30 PM
  Fernanda Fernandez | Tuesday - Saturday | 9:00 AM - 5:30 PM
  Joao Miguel Campos | Monday - Friday | 7:00 AM - 3:00 PM
  Josefina Rubino | Monday - Friday | 9:00 AM - 5:30 PM
  Juan Milano | Wednesday - Sunday | 9:00 AM - 5:30 PM
  Lihue Alvarez | Monday - Thursday + | 9:00 AM - 5:30 PM
  Malena Sosa | Wednesday - Sunday | 9:00 AM - 5:30 PM
  Marcelo Gerbeaut | Wednesday - Sunday | 9:00 AM - 5:30 PM
  Maria Camba | Monday - Friday | 9:00 AM - 5:30 PM
  Maria Josefina Boldrer | Monday - Friday | 9:00 AM - 5:30 PM
  Milagros Cudeiro | Monday - Friday | 9:00 AM - 5:30 PM
  Oriana Tuttobene | Friday - Tuesday | 12:00 PM - 8:30 PM
  Stefania Ramundo | Tuesday - Saturday | 9:00 AM - 5:30 PM
  Valentin Cruz | Wednesday - Sunday | 9:00 AM - 5:30 PM

Team Angelo (Titans):
  Agustin Mauvezin | Monday - Friday | 9:00 AM - 5:30 PM
  Ailen Leiva | Monday - Thursday + | 9:00 AM - 5:30 PM
  Alejandra Saa | Monday - Thursday + | 9:00 AM - 5:30 PM
  Allan Martins | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Ianis Gavriz | Monday - Friday | 8:00 AM - 4:30 PM
  Iara Berdayes | Friday - Tuesday | 12:00 PM - 8:30 PM
  Janaina Aicardo | Monday - Thursday + | 9:00 AM - 5:30 PM
  Juan Pablo Gutierrez | Monday - Thursday + | 9:00 AM - 5:30 PM
  Katharina Thiede | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Ludmila Catalan | Monday - Friday | 9:00 AM - 5:30 PM
  Melissa Katemo | Friday - Tuesday | 7:00 AM - 3:30 PM
  Melissa Salas | Monday - Thursday + | 12:00 PM - 8:30 PM
  Motunrayo Bamgbose | Monday - Friday | 7:00 AM - 3:30 PM
  Victoria Antunes Bueno | Friday - Tuesday | 12:00 PM - 8:30 PM

Team Martin (Academia):
  Anabella Roldan | Monday - Friday | 11:00 AM - 7:30 PM
  Elbert Arcila | Monday - Thursday + | 11:00 AM - 7:30 PM
  Joana Garcia | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Joaquin Castillo | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Leonardo De Rezende | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Lucia Torralba | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Luhanna Vegh | Monday - Thursday + | 11:00 AM - 7:30 PM
  Magali Rocio | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Maria Clara Lima | Monday - Thursday + | 11:00 AM - 7:30 PM
  Richard Silva | Monday - Thursday + | 11:00 AM - 7:30 PM
  Sebastian Balao | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Sebastian Estrello | Wednesday - Sunday | 11:00 AM - 7:30 PM
  Suellen Grabowski | Monday - Thursday + | 12:00 PM - 8:30 PM

NOT STARTED YET (leave these out of "records" until I move them to the ROSTER):
  (nobody right now)
```

---

### Example of the output (first rows only)

```json
{
  "metadata": {
    "reportType": "CDR Attendance",
    "cadence": "Weekly",
    "periodLabel": "11/17"
  },
  "meeting": {
    "date": "2026-11-17",
    "start": "13:01",
    "end": "14:00",
    "durationMinutes": 59
  },
  "records": [
    {
      "cdr": "Araceli Pinget",
      "teamLead": "Valentina",
      "minutes": 57
    },
    {
      "cdr": "Dayana Jaramillo",
      "teamLead": "Valentina",
      "minutes": 59
    }
  ]
}
```

### What the dashboard shows

- **Attendance by Team:** each team lead's share of CDRs present (in at least **95%** of the meeting)
  across all meetings, leaving out the CDRs excused by schedule, best and lowest highlighted, plus the % of each of the last six meetings.
- **CDR Attendance:** every CDR with their status in the latest meeting (Present / Left early or late
  / Absent / Excused), minutes, and their overall attendance. Defaults to the ones who missed the latest meeting.
- The "For Mairenis" section on the landing page links here as question 5.

---

## 14. Campaign Performance

This report answers: **how is each campaign converting, which CDRs convert best in each one, and
where do Salesforce and BI disagree?** For each period, give Claude two things together with the
prompt below:

1. The **BI campaigns export** (e.g. `Camps Data <dates>.xlsx`): one row per CDR × campaign with
   total calls, unique calls, answered, qualified PCs, ICs (ICS code) and FU Later.
2. The **Salesforce campaign members** of the active campaigns (who is assigned to each campaign).

One period = one JSON = one publish. Publishing the same period again (same `periodStart` and
`periodEnd`) replaces the earlier one, so a corrected JSON can simply be published again. The
dashboard keeps every period and lets you pick one.

---

## Instruction to paste into your Claude chat

```
Convert the attached BI campaigns export and Salesforce campaign members into a Campaign Performance
JSON. This is a strict data contract — an automated system parses this JSON and will reject it if any
key is renamed, missing, or restructured.

SCHEMA (use these exact keys, nesting, and types):

{
  "metadata": {
    "reportType": "Campaign Performance",
    "cadence": string,                 // "Ad hoc" | "Weekly" | "Biweekly" | "Monthly"
    "periodLabel": string,             // "MM/DD – MM/DD" of the call dates
    "periodStart": string,             // ISO "YYYY-MM-DD", first call date
    "periodEnd": string                // ISO "YYYY-MM-DD", last call date
  },
  "campaigns": [                       // one per campaign, in the order to show them
    {
      "campaign": string,              // exact campaign name
      "source": string,                // "Salesforce + BI" | "Salesforce only" | "BI only"
      "language": string,              // "English" | "Spanish" | "Portuguese"
      "sfMembers": number,             // members in Salesforce (0 for "BI only")
      "cdrsWithCalls": number,         // CDRs with at least one call in BI
      "cdrsConverting": number,        // CDRs with at least one IC
      "totalCalls": number,            // BI totals — OMIT these six for "Salesforce only"
      "uniqueCalls": number,
      "answered": number,
      "qualified": number,
      "ics": number,
      "convAnsweredPct": number | null // ics ÷ answered × 100, 1 decimal; null when answered = 0
    }
  ],
  "cdrs": [                            // one per CDR × campaign
    {
      "campaign": string,              // must match a "campaign" above exactly
      "cdr": string,                   // the Salesforce spelling of the name
      "team": string,                  // BI team ("Team 1".."Team 4"); "" when the CDR has no calls
      "sfMember": boolean,             // member of this campaign in Salesforce
      "status": string,                // see STATUS
      "totalCalls": number,            // BI metrics — OMIT all nine when the CDR has no calls
      "uniqueCalls": number,
      "answered": number,
      "qualified": number,
      "ics": number,
      "followUpLater": number,
      "answeredRatePct": number,       // answered ÷ totalCalls × 100, 1 decimal
      "convAnsweredPct": number | null,  // ics ÷ answered × 100, 1 decimal; null when answered = 0
      "convQualifiedPct": number | null  // ics ÷ qualified × 100, 1 decimal; null when qualified = 0
    }
  ],
  "notes": [string]                    // OPTIONAL: sources and name matches, one sentence each
}

STATUS (pick exactly one per row):
- "ok"                 – Salesforce member of the campaign with calls in BI
- "called_not_member"  – has calls in BI for a Salesforce campaign but is NOT a member of it
- "member_no_calls"    – Salesforce member, but no calls in BI for that campaign
- "campaign_not_in_bi" – the campaign is "Salesforce only" (every member gets this status)
- "bi_only"            – the campaign is "BI only" (every CDR with calls gets this status)

RULES:
1. Include every Salesforce member of every campaign AND every CDR with calls in BI.
2. Match names between BI and Salesforce ignoring accents and capitalization; when BI uses a different
   name (e.g. "Julieth Jaramillo" = "Dayana Jaramillo"), use the Salesforce spelling and list the
   match in "notes".
3. If a CDR shows under two teams in the same campaign in BI, add their numbers together and write
   both teams in "team" ("Team 1, Team 4").
4. Campaign totals come from BI's campaign total row (unique/answered without duplicates), not from
   adding the CDR rows.
5. Do not compute rankings, low-volume flags or KPIs — the dashboard does that (low volume = under
   50 calls).

Before you respond, verify:
[ ] Every "cdrs[].campaign" matches one "campaigns[].campaign" exactly.
[ ] "Salesforce only" campaigns and CDRs without calls have no metric keys at all.
[ ] Per campaign, the members with sfMember = true add up to "sfMembers", the rows with calls add up
    to "cdrsWithCalls", and the rows with ics > 0 add up to "cdrsConverting".

Output ONLY a single fenced JSON code block, then a short list of the name matches you made and any
CDR you could not match.
```

---

## Reference schema (first rows only)

```json
{
  "metadata": { "reportType": "Campaign Performance", "cadence": "Ad hoc", "periodLabel": "11/15 – 12/02", "periodStart": "2026-11-15", "periodEnd": "2026-12-02" },
  "campaigns": [
    { "campaign": "Lead Stage: No Answer | EB2 | ENG", "source": "Salesforce + BI", "language": "English", "sfMembers": 19, "cdrsWithCalls": 17, "cdrsConverting": 7, "totalCalls": 2982, "uniqueCalls": 694, "answered": 209, "qualified": 174, "ics": 72, "convAnsweredPct": 34.4 },
    { "campaign": "Opportunity Stage: Closed Lost | Other Reason | SPA", "source": "Salesforce only", "language": "Spanish", "sfMembers": 5, "cdrsWithCalls": 0, "cdrsConverting": 0 }
  ],
  "cdrs": [
    { "campaign": "Lead Stage: No Answer | EB2 | ENG", "cdr": "Motunrayo Bamgbose", "team": "Team 1", "sfMember": true, "status": "ok", "totalCalls": 596, "uniqueCalls": 339, "answered": 59, "qualified": 53, "ics": 28, "followUpLater": 5, "answeredRatePct": 9.9, "convAnsweredPct": 47.5, "convQualifiedPct": 52.8 },
    { "campaign": "Lead Stage: No Answer | EB2 | ENG", "cdr": "Joana Garcia", "team": "", "sfMember": true, "status": "member_no_calls" }
  ],
  "notes": ["Names matched between BI and Salesforce: Julieth Jaramillo = Dayana Jaramillo."]
}
```

## Publishing it

1. Copy the JSON block Claude generated.
2. Go to `/admin`, log in.
3. In **Tipo de reporte**, select **Campaign Performance**.
4. Paste the JSON and click **Publicar reporte**.
5. It appears immediately at `/reports/campaign-performance`.

## What the dashboard shows

- **Headline and KPIs:** best conversion among CDRs with enough volume, Salesforce campaigns with BI
  data, ICs booked, CDRs converting, cases to review and low-volume rows.
- **Summary by campaign:** source, members, CDRs calling and converting, calls, answered, ICs and conversion.
- **Conversion by CDR and campaign:** ranking of CDRs with 50+ calls and at least one answered call
  (grey bars = BI-only campaigns).
- **Detail by campaign:** every member and every CDR with calls, with all the metrics, one campaign at a time.
- **To review / Low volume:** Salesforce vs BI mismatches, and CDRs under 50 calls to talk to.
