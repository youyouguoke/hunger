"use client";

import { useEffect, useMemo, useState } from "react";
import type { EacStatus as EacStatusData, ReverifiedRow, UpdateEntry } from "@/lib/data/updates";
import { EacStatus } from "./EacStatus";

// The returning-player delta behind /updates/ (PRD mw-5, home card promise):
// the log itself is the same for everyone, but the page remembers when this
// device last visited (localStorage only — no account, nothing leaves the
// browser) and opens on what changed since that visit: shipped missives and
// the rows the missive re-verified, each one linked, with a filter that hides
// everything unchanged. A first-time visitor gets the plain log plus a note
// that the delta starts from today.
const LAST_VISIT_KEY = "hunger.updates.lastVisit";

type DeltaEntry = {
  entry: UpdateEntry;
  entryIsNew: boolean;
  rows: ReverifiedRow[];
};

function readLastVisit(): string | null {
  try {
    const value = window.localStorage.getItem(LAST_VISIT_KEY);
    return value && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) ? value : null;
  } catch {
    return null;
  }
}

function writeLastVisit(): void {
  try {
    window.localStorage.setItem(LAST_VISIT_KEY, new Date().toISOString());
  } catch {
    // Storage unavailable (private mode): the log still renders in full,
    // only the since-last-visit delta cannot persist.
  }
}

/** "2026-11-27" → "November 27, 2026" — pinned locale and clock so the stamp reads the same everywhere. */
function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** "2026-11-30T14:02:00.000Z" → "November 30, 2026, 14:02 UTC". */
function formatStamp(isoDateTime: string): string {
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return "";
  const iso = parsed.toISOString();
  return `${formatDay(iso.slice(0, 10))}, ${iso.slice(11, 16)} UTC`;
}

/** Entries and rows stamped on or after the day of the stored visit. */
function deltaSince(updates: UpdateEntry[], sinceIso: string): DeltaEntry[] {
  const day = sinceIso.slice(0, 10);
  return updates
    .filter((entry) => entry.state === "shipped")
    .map((entry) => ({
      entry,
      entryIsNew: entry.date >= day,
      rows: entry.reverified.filter((row) => row.observedAt >= day),
    }))
    .filter((item) => item.entryIsNew || item.rows.length > 0);
}

function newestStamp(updates: UpdateEntry[]): string {
  let newest = "";
  for (const entry of updates) {
    if (entry.state === "shipped" && entry.date > newest) newest = entry.date;
    for (const row of entry.reverified) {
      if (row.observedAt > newest) newest = row.observedAt;
    }
  }
  return newest;
}

/** Hours between two ISO dates, anchored at noon UTC so the count is exact. */
function hoursBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T12:00:00Z`);
  const to = Date.parse(`${toIso}T12:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.round((to - from) / 3600000);
}

export function UpdatesLog({ updates, eacFallback }: { updates: UpdateEntry[]; eacFallback: EacStatusData }) {
  const [mounted, setMounted] = useState(false);
  const [lastVisit, setLastVisit] = useState<string | null>(null);
  const [firstVisit, setFirstVisit] = useState(false);
  const [onlyChanged, setOnlyChanged] = useState(false);

  useEffect(() => {
    const previous = readLastVisit();
    setLastVisit(previous);
    setFirstVisit(!previous);
    writeLastVisit();
    setMounted(true);
  }, []);

  const delta = useMemo(() => (lastVisit ? deltaSince(updates, lastVisit) : []), [updates, lastVisit]);
  const changed = useMemo(() => new Map(delta.map((item) => [item.entry.id, item])), [delta]);
  const newest = useMemo(() => newestStamp(updates), [updates]);
  const shippedLoops = updates.filter((entry) => entry.state === "shipped" && entry.reverified.length > 0);
  const deltaRows = delta.reduce((sum, item) => sum + item.rows.length, 0);
  const deltaMissives = delta.filter((item) => item.entryIsNew).length;

  return (
    <>
      {mounted ? (
        <div className="delta-panel" data-testid="visit-delta" role="region" aria-label="Changes since your last visit">
          {firstVisit ? (
            <p className="delta-note">
              First visit noted — on this device only, nothing leaves your browser. Next time you come back, this box
              shows what changed since today: shipped missives and the rows they re-verified.
            </p>
          ) : (
            <>
              <p className="delta-title">Since your last visit — {lastVisit ? formatStamp(lastVisit) : ""}</p>
              {delta.length === 0 ? (
                <p className="delta-note">
                  Nothing has changed since your last visit. The newest stamp in the log below is{" "}
                  <time dateTime={newest}>{formatDay(newest)}</time>.
                </p>
              ) : (
                <>
                  <p className="delta-note">
                    {deltaMissives === 0
                      ? `No new missives — ${deltaRows} ${deltaRows === 1 ? "fact row" : "fact rows"} re-verified since ${formatStamp(lastVisit as string)}`
                      : `${deltaMissives} ${deltaMissives === 1 ? "missive" : "missives"} shipped · ${deltaRows} ${
                          deltaRows === 1 ? "fact row" : "fact rows"
                        } re-verified since ${formatStamp(lastVisit as string)}`}
                  </p>
                  <ul className="delta-list">
                    {delta.map(({ entry, entryIsNew, rows }) => (
                      <li key={entry.id}>
                        <a href={`#${entry.id}`}>{entry.name}</a>
                        {entryIsNew
                          ? " — shipped"
                          : ` — ${rows.length} ${rows.length === 1 ? "row" : "rows"} re-verified`}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="delta-toggle"
                    aria-pressed={onlyChanged}
                    onClick={() => setOnlyChanged((value) => !value)}
                  >
                    {onlyChanged
                      ? "Showing only what changed — show the full log"
                      : "Show only what changed since my last visit"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      ) : null}
      <EacStatus fallback={eacFallback} />
      {shippedLoops.map((entry, loopIndex) => {
        const first = entry.reverified.reduce(
          (min, row) => (row.observedAt < min ? row.observedAt : min),
          entry.reverified[0].observedAt,
        );
        return (
          <div className="verify-loop" key={`loop-${entry.id}`} data-testid="verify-loop">
            <p className="verify-loop-title">{loopIndex === 0 ? "The 24-hour verify loop, stamped" : `The same 24-hour verify loop, stamped for ${entry.name}`}</p>
            <ol className="verify-loop-steps">
              <li>
                Official change lands on Steam news:{" "}
                <time dateTime={entry.date}>{formatDay(entry.date)}</time>.
              </li>
              {loopIndex === 0 ? (
                <>
                  <li>
                    The diff below goes up the same day the official post is verifiable — a workflow, not a speed
                    promise.
                  </li>
                  <li>
                    First affected row re-verified{" "}
                    <time dateTime={first}>{formatDay(first)}</time> —{" "}
                    <strong>{hoursBetween(entry.date, first)} hours after the official change</strong>, inside the
                    loop&apos;s 24-hour stamp.
                  </li>
                  <li>
                    Rows that need a fresh field count wait for the walk and carry their own later stamp — the
                    official→checked pair is printed on every row, nothing hidden.
                  </li>
                </>
              ) : (
                <li>
                  First affected row re-verified{" "}
                  <time dateTime={first}>{formatDay(first)}</time> —{" "}
                  <strong>{hoursBetween(entry.date, first)} hours after the official change</strong>, inside the
                  loop&apos;s 24-hour stamp.
                </li>
              )}
            </ol>
          </div>
        );
      })}
      {updates.map((entry) => {
        const entryDelta = mounted ? changed.get(entry.id) : undefined;
        if (mounted && onlyChanged && !entryDelta) return null;
        const visitDay = mounted && lastVisit ? lastVisit.slice(0, 10) : null;
        return (
          <article key={entry.id} className="update-entry" id={entry.id}>
            <h2>{entry.name}</h2>
            <p className="update-meta">
              {entry.state === "shipped" ? "Shipped" : "Upcoming"} ·{" "}
              <time dateTime={entry.date}>{formatDay(entry.date)}</time>
              {entryDelta ? (
                <span className="delta-chip">
                  {entryDelta.entryIsNew
                    ? "New since your last visit"
                    : `${entryDelta.rows.length} ${entryDelta.rows.length === 1 ? "row" : "rows"} re-checked since your last visit`}
                </span>
              ) : null}
            </p>
            <p>{entry.summary}</p>
            {entry.changes.length > 0 ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">What moved</th>
                      <th scope="col">Before</th>
                      <th scope="col">Now</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.changes.map((change) => (
                      <tr key={change.subject}>
                        <td>{change.subject}</td>
                        <td>{change.before}</td>
                        <td>{change.after}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {entry.reverified.length > 0 ? (
              <>
                <h3>What we re-verified afterwards</h3>
                <ul className="reverify-list">
                  {entry.reverified.map((row) => {
                    const rowIsNew = visitDay ? row.observedAt >= visitDay : false;
                    return (
                      <li key={row.what} className={rowIsNew ? "reverify-new" : undefined}>
                        <a href={row.route}>{row.route === "/" ? "Home fact ledger" : row.route}</a> — {row.what}
                        <span className="row-meta">
                          official {formatDay(entry.date)} → checked {formatDay(row.observedAt)}
                        </span>
                        {rowIsNew ? <span className="delta-chip">re-checked since your last visit</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
            <p className="row-meta update-sources">
              Sources:{" "}
              {entry.sources.map((source, index) => (
                <span key={source.url}>
                  <a href={source.url}>{source.label}</a>
                  {index < entry.sources.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
          </article>
        );
      })}
    </>
  );
}
