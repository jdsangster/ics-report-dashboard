# Prompt for generating the Campaign Performance JSON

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
