"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronDown, Search } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { eventsPerformanceData as report } from "@/lib/eventsPerformanceData";

const fmtNum = (value: number | null) =>
  typeof value === "number" ? value.toLocaleString("en-US") : "–";

const fmtPct = (value: number | null) =>
  typeof value === "number" ? `${value.toFixed(1)}%` : "–";

export default function EventsPerformancePage() {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("All sources");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const sources = useMemo(
    () => [...new Set(report.eventsData.map((event) => event.source))],
    []
  );

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return report.eventsData
      .map((event, index) => ({ event, index }))
      .filter(({ event }) => {
        const matchesSource = source === "All sources" || event.source === source;
        const searchable = `${event.event} ${event.code} ${event.source} ${event.internalNote} ${event.hosts.map((host) => host.name).join(" ")}`.toLocaleLowerCase();
        return matchesSource && (!q || searchable.includes(q));
      });
  }, [query, source]);

  const toggleEvent = (index: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleVisible = () => {
    setExpanded((current) => {
      const allVisibleOpen = visibleEvents.every(({ index }) => current.has(index));
      if (allVisibleOpen) return new Set([...current].filter((index) => !visibleEvents.some((item) => item.index === index)));
      return new Set([...current, ...visibleEvents.map(({ index }) => index)]);
    });
  };

  const allVisibleOpen = visibleEvents.length > 0 && visibleEvents.every(({ index }) => expanded.has(index));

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
              <h1 className="text-lg font-semibold tracking-tight text-foreground">Events Performance</h1>
              <p className="text-xs text-muted">Short Funnel performance by CDR, with each Calendly event assignment</p>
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
              <h2 className="text-xl font-semibold tracking-tight text-foreground">Events Performance · {report.periodLabel}</h2>
              <p className="mt-1 text-xs text-muted">All active Calendly events from the roster, including events without a letter code.</p>
            </div>
            <span className="w-fit rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              {report.events} events · {report.assignments} assignments
            </span>
          </div>

          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard label="Short Funnel calls" value={fmtNum(report.calls)} />
            <MetricCard label="Answered calls" value={fmtNum(report.answered)} />
            <MetricCard label="ICS Code" value={fmtNum(report.ics)} />
            <MetricCard label="Conversion · ICS ÷ answered" value={fmtPct(report.conversionPct)} accent />
          </section>

          <div className="rounded-xl border border-accent/20 bg-accent/5 p-4 text-sm leading-relaxed text-muted">
            <p className="font-semibold text-foreground">How to read this report</p>
            <p className="mt-1">Each CDR’s overall Short Funnel conversion (ICS Code ÷ answered calls) is shown beside every event they host. The source files do not attribute calls or ICs to individual events, so this is not an event-specific conversion. CDRs can appear in multiple events; event rows are not additive.</p>
          </div>

          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">CDR assignments by event</h3>
                <p className="mt-1 text-xs text-muted">Search by event or CDR, or filter by the roster’s source label.</p>
              </div>
              <button
                type="button"
                onClick={toggleVisible}
                className="w-fit rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
              >
                {allVisibleOpen ? "Collapse visible events" : "Expand visible events"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_240px]">
              <label className="relative block">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search events or CDRs"
                  aria-label="Search events or CDRs"
                  className="w-full rounded-lg border border-border-subtle bg-surface py-2.5 pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
                />
              </label>
              <label className="relative block">
                <select
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                  aria-label="Filter by source"
                  className="w-full appearance-none rounded-lg border border-border-subtle bg-surface px-3 py-2.5 pr-9 text-sm text-foreground outline-none focus:border-accent"
                >
                  <option>All sources</option>
                  {sources.map((item) => <option key={item}>{item}</option>)}
                </select>
                <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
              </label>
            </div>

            <div className="space-y-2">
              {visibleEvents.map(({ event, index }) => {
                const isOpen = expanded.has(index);
                return (
                  <article key={`${event.code}-${event.event}-${index}`} className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
                    <button
                      type="button"
                      onClick={() => toggleEvent(index)}
                      aria-expanded={isOpen}
                      className="flex w-full flex-wrap items-center gap-2.5 px-4 py-3.5 text-left transition-colors hover:bg-surface-elevated sm:flex-nowrap"
                    >
                      <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground">{event.event}</span>
                      {event.code ? (
                        <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">{event.code}</span>
                      ) : (
                        <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-0.5 text-[11px] font-medium text-muted">No letter</span>
                      )}
                      <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-0.5 text-[11px] text-muted">{event.source}</span>
                      <span className="whitespace-nowrap text-xs text-muted">{event.hosts.length} CDRs</span>
                      <ChevronDown size={15} className={`shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {event.internalNote && <p className="border-t border-border-subtle/70 px-4 py-2 text-xs text-muted">{event.internalNote}</p>}
                    {isOpen && (
                      <div className="overflow-x-auto border-t border-border-subtle">
                        <table className="w-full min-w-[650px] border-collapse text-sm">
                          <thead>
                            <tr className="bg-surface-elevated/70 text-[10px] font-semibold uppercase tracking-wide text-muted">
                              <th className="px-4 py-2.5 text-left">Assigned CDR</th>
                              <th className="px-3 py-2.5 text-right">SF calls</th>
                              <th className="px-3 py-2.5 text-right">Answered</th>
                              <th className="px-3 py-2.5 text-right">ICS Code</th>
                              <th className="px-4 py-2.5 text-right">Conversion</th>
                            </tr>
                          </thead>
                          <tbody>
                            {event.hosts.map((host) => (
                              <tr key={`${event.event}-${host.name}`} className="border-t border-border-subtle/70">
                                <td className="px-4 py-2.5 text-left font-medium text-foreground">
                                  <span>{host.name}</span>
                                  {host.metricCdr && host.metricCdr !== host.name && <span className="ml-2 text-[11px] font-normal text-muted">Matched as {host.metricCdr}</span>}
                                  {!host.metricCdr && <span className="ml-2 text-[11px] font-normal text-gold">Name not matched</span>}
                                </td>
                                <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(host.calls)}</td>
                                <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(host.answered)}</td>
                                <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(host.ics)}</td>
                                <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-foreground">{fmtPct(host.conversionPct)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </article>
                );
              })}
              {visibleEvents.length === 0 && <p className="rounded-xl border border-border-subtle bg-surface p-6 text-center text-sm text-muted">No events match this search.</p>}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">CDRs with Short Funnel activity not listed as an event host</h3>
              <p className="mt-1 text-xs text-muted">These names appear in the BI export but not in the host roster in the PDF; review the roster or the name match.</p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
              <table className="w-full min-w-[620px] border-collapse text-sm">
                <thead>
                  <tr className="bg-surface-elevated/70 text-[10px] font-semibold uppercase tracking-wide text-muted">
                    <th className="px-4 py-2.5 text-left">CDR</th><th className="px-3 py-2.5 text-right">SF calls</th><th className="px-3 py-2.5 text-right">Answered</th><th className="px-3 py-2.5 text-right">ICS Code</th><th className="px-4 py-2.5 text-right">Conversion</th>
                  </tr>
                </thead>
                <tbody>
                  {report.unassignedCdrs.map((cdr) => (
                    <tr key={cdr.cdr} className="border-t border-border-subtle/70">
                      <td className="px-4 py-2.5 font-medium text-foreground">{cdr.cdr}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(cdr.calls)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(cdr.answered)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-muted">{fmtNum(cdr.ics)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-foreground">{fmtPct(cdr.conversionPct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface p-4 text-xs leading-relaxed text-muted">
            <h3 className="text-sm font-semibold text-foreground">Definitions and sources</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4">
              <li>Conversion = ICS Code ÷ answered calls for each CDR from 11/15–12/03/2026.</li>
              <li>Roster: active CDR Calendly events in <em>eventos CDRs.pdf</em>, including all 37 events and those without a letter.</li>
              <li>Short Funnel metrics: <em>SF 15 to 3 Dec.xlsx</em>, less campaign calls in <em>Camps Data 15:11-3:12.xlsx</em>, grouped by CDR.</li>
              <li>The detailed CDR rows are used for individual rates. The export’s overall answered-call total differs from the sum of its CDR rows.</li>
              <li>Names that could not be matched confidently are shown as N/D: {report.cdrsNotMatched.join(", ")}.</li>
            </ul>
          </section>
        </motion.div>
      </main>

      <footer className="border-t border-border-subtle px-6 py-4 text-center text-xs text-muted">
        Colombo&amp;Hurd · Calendly event roster + Short Funnel BI exports → Reports Center
      </footer>
    </div>
  );
}

function MetricCard({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${accent ? "text-accent" : "text-foreground"}`}>{value}</p>
    </div>
  );
}
