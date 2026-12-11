"use client";

// The home page's verified-facts ledger (capability "query-launch-facts",
// operation "dataset-query"): one search field over the fact/value columns of
// content.home.json's live-data table, a live match count announced to screen
// readers, per-row status chips, and each row's evidence line — the brass
// LAST CHECKED stamp plus its official source link. Everything runs in the
// visitor's browser: no input leaves the page, and the task events below
// carry counts and an in-memory attempt id only, never the query text.

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { entityIconPath } from "@/lib/content";
import { cellsMatch, useSlashFocus } from "@/lib/search";
import { rememberTool, trackEvent } from "@/lib/events";
import type { UiStrings } from "@/lib/ui-strings";

export type LedgerRow = {
  cells: string[];
  status?: "working" | "expired" | "unconfirmed";
  recordKey?: string;
  evidenceRefs?: string[];
  observedAt?: string;
  sourceUrl?: string;
};

export type LedgerDataset = {
  columns: string[];
  rows: LedgerRow[];
  lastCheckedAt: string;
};

type LedgerStrings = UiStrings["ledger"];

const CAPABILITY_ID = "query-launch-facts";
const OPERATION = "dataset-query";
const MAX_QUERY = 60;
// The capability contract searches the Fact and Value columns (0 and 1).
const SEARCH_COLUMNS = 2;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Deterministic English date formatting: the page is statically exported, so
// locale/timezone-dependent rendering could mismatch between server and client.
function formatDate(iso: string | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));
  if (!match) return String(iso ?? "");
  return `${MONTHS[Number(match[2]) - 1]} ${Number(match[3])}, ${match[1]}`;
}

// The last-checked stamp is the page's freshness marker: the date renders as a
// real <time> element (machine-readable datetime, visible date) in the static
// HTML, not just as plain text.
function StampDate({ template, iso }: { template: string; iso: string | undefined }) {
  const [prefix, suffix = ""] = template.split("{date}");
  if (!iso) return <>{prefix}{suffix}</>;
  return (
    <>
      {prefix}
      <time dateTime={iso}>{formatDate(iso)}</time>
      {suffix}
    </>
  );
}

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function LedgerQuery({
  dataset,
  rowMedia,
  strings,
  toolTitle,
}: {
  dataset: LedgerDataset;
  rowMedia: Record<string, { src: string; alt: string }>;
  strings: LedgerStrings;
  toolTitle: string;
}) {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  // The bare run: pressing Search on a pristine, empty box is the tool's
  // default operation — it runs and shows every fact, stamped as a result
  // (the note line below says so). Once spent, a later bare press asks for
  // a term instead of silently repeating the same default run.
  const [bare, setBare] = useState(false);
  const [bareUsed, setBareUsed] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // "/" anywhere on the page focuses the search (parity T7).
  useSlashFocus(inputRef);
  const attemptId = useRef(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const erroredRef = useRef(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<number | null>(null);

  const tooLong = query.length > MAX_QUERY;
  const needle = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (tooLong) return [];
    if (!needle) return dataset.rows;
    // Synonym-aware matching (parity T7): "specs" finds the RAM row,
    // "kevlar" finds the armour row, via lib/search's expansion table.
    return dataset.rows.filter((row) => cellsMatch(row.cells.slice(0, SEARCH_COLUMNS), query));
  }, [dataset.rows, needle, query, tooLong]);
  const total = dataset.rows.length;
  const shown = matches.length;
  const verifiedShown = matches.filter((row) => row.status === "working").length;
  // An empty submit is its own visible state: the first bare press runs the
  // default search (everything, stamped "result"); a later bare press shows
  // the empty-note, so the visitor is told what to type instead of nothing.
  const state =
    tooLong
      ? "error"
      : needle
        ? "result"
        : submitted
          ? bare
            ? "result"
            : "empty"
          : "idle";

  // One attempt per page load: task_start only on the first interaction
  // (later starts report retry), task_complete once the result is ready,
  // task_error once with the reason. No query text is ever reported.
  useEffect(() => {
    if (!startedRef.current) return;
    if (state === "result" && !completedRef.current) {
      completedRef.current = true;
      trackEvent("task_complete", {
        capability: CAPABILITY_ID,
        operation: OPERATION,
        attempt_id: attemptId.current,
        result_count: shown,
        visible_verified: verifiedShown,
      });
    }
    if (state === "error" && !erroredRef.current) {
      erroredRef.current = true;
      trackEvent("task_error", {
        capability: CAPABILITY_ID,
        operation: OPERATION,
        attempt_id: attemptId.current,
        reason: "query_too_long",
      });
    }
  }, [state, shown, verifiedShown, attemptId]);

  function reportStart() {
    const retry = startedRef.current;
    startedRef.current = true;
    trackEvent("task_start", {
      capability: CAPABILITY_ID,
      operation: OPERATION,
      attempt_id: attemptId.current,
      retry,
    });
    // The return path (growth brief): remember the section this run belongs
    // to — its public title and anchor only, never the query — so a later
    // visit can greet the visitor and link straight back to it.
    rememberTool({ id: "live-data", label: toolTitle, href: "#live-data" });
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    if (!startedRef.current) reportStart();
    setBare(false);
    setQuery(event.target.value);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The field's live value wins at submit: a browser autofill (or any fill
    // that bypasses React's onChange) still drives the filter, and an empty
    // box shows the empty-note instead of silently doing nothing.
    const field = event.currentTarget.elements.namedItem("ledger-search");
    const raw = field instanceof HTMLInputElement ? field.value : "";
    if (raw !== query) setQuery(raw);
    if (raw.trim() === "") {
      if (!bareUsed) {
        // First bare press: run the tool's default — every fact, unfiltered,
        // shown as a real result. A later bare press asks for a term.
        setBare(true);
        setBareUsed(true);
      } else {
        setBare(false);
      }
    } else {
      setBare(false);
    }
    reportStart();
    setSubmitted(true);
  }

  function clear() {
    setQuery("");
    setSubmitted(false);
    setBare(false);
  }

  // The result's own export step (growth funnel): copy the shown facts —
  // value, status, date and evidence link — as plain text. The export event
  // carries counts and the attempt id only, never the query text.
  async function copyResults() {
    const lines = matches.map((row) => {
      const status =
        row.status === "working" ? "verified working" : row.status === "expired" ? "expired" : "unconfirmed";
      const observed = row.observedAt ? formatDate(row.observedAt) : "";
      const source = row.sourceUrl ? `${sourceLabel(row.sourceUrl)} — ${row.sourceUrl}` : "";
      return [row.cells[0], row.cells[1], status, observed, source].filter(Boolean).join(" — ");
    });
    const header = `HUNGER launch facts — ${strings.stampTemplate.replace("{date}", formatDate(dataset.lastCheckedAt))}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText([header, ...lines].join("\n"));
      setCopyState("copied");
      trackEvent("export", {
        capability: CAPABILITY_ID,
        operation: OPERATION,
        attempt_id: attemptId.current,
        method: "clipboard",
        format: "text",
        result_count: shown,
      });
    } catch {
      setCopyState("failed");
    }
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState("idle"), 4000);
  }

  const countParts = strings.countTemplate.split("{shown}");
  const countSuffix = (countParts[1] ?? "").replace("{total}", String(total));

  return (
    <section
      className="toolcard"
      data-capability={CAPABILITY_ID}
      data-operation={OPERATION}
      data-state={state}
      data-task-reason={state === "error" ? "query_too_long" : undefined}
    >
      <div className="toolhead">
        <span className="stamp">
          <StampDate template={strings.stampTemplate} iso={dataset.lastCheckedAt} />
        </span>
      </div>
      <form className="search-row" onSubmit={onSubmit}>
        <label className="search-label" htmlFor="ledger-search">
          {strings.searchLabel}
        </label>
        <input
          ref={inputRef}
          id="ledger-search"
          className="search-input"
          type="search"
          value={query}
          onChange={onChange}
          placeholder={strings.searchPlaceholder}
          aria-invalid={tooLong || state === "empty" ? true : undefined}
          aria-describedby={tooLong || state === "empty" ? "ledger-search-error" : "ledger-search-hint"}
        />
        <button type="submit" className="btn btn-primary" data-jtbd-action="search-facts" data-applied={state === "result" ? "true" : undefined}>
          {strings.searchLabel}
        </button>
        {/* Clearing only has something to do once the visitor typed or ran a
            search, so the first screen stays free of a dead control. */}
        {query !== "" || submitted ? (
        <button type="button" className="clear-btn" onClick={clear}>
          {strings.clearSearch}
        </button>
        ) : null}
      </form>
      <p className="hint" id="ledger-search-hint">
        {strings.hint}
      </p>
      {tooLong ? (
        <p className="field-error" id="ledger-search-error" role="alert">
          {strings.validation}
        </p>
      ) : null}
      <div data-tool-output>
        <p className="count" role="status" aria-live="polite">
          {countParts[0]}
          <strong>{shown}</strong>
          {countSuffix}
          {state === "empty" ? (
            // The empty submit's own visible state, where the visitor's eye
            // already is: the counter says plainly that nothing was filtered.
            <span className="count-note"> · no filter applied</span>
          ) : null}
        </p>
        {state === "result" && !needle && submitted ? (
          // The bare run's own result line: the press visibly did something —
          // it ran with no terms, so the whole ledger is the result.
          <p className="result-note">{strings.bareRunNote}</p>
        ) : null}
        {state === "empty" ? (
          // An empty submit is a distinct error state, not a neutral prompt
          // (QA advice A17): red field edge, alert role, explicit instruction.
          <p className="field-error" role="alert" id="ledger-search-error">
            {strings.emptyQuery}
          </p>
        ) : null}
        {state === "result" ? (
          // The result's own export action (P6: copy stays visible where the
          // result is), with its state on the button label itself.
          <div className="result-actions">
            <button
              type="button"
              className="clear-btn"
              onClick={() => void copyResults()}
              aria-live="polite"
              data-copy-state={copyState}
            >
              {copyState === "copied"
                ? strings.copied
                : copyState === "failed"
                  ? strings.copyFailed
                  : strings.copyResults}
            </button>
          </div>
        ) : null}
        <div
          role="region"
          aria-label={strings.caption}
          tabIndex={0}
          style={{ overflowX: "auto" }}
        >
          <table className="ledger">
            <caption className="sr-only">{strings.caption}</caption>
            <thead>
              <tr>
                {dataset.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matches.map((row) => {
                const icon = entityIconPath(row.recordKey);
                const media = row.recordKey ? rowMedia[row.recordKey] : undefined;
                const verified = row.status === "working";
                return (
                  <tr key={row.recordKey ?? row.cells.join("|")}>
                    <td className="fact">
                      {media ? (
                        <img
                          className="row-thumb"
                          src={media.src}
                          alt={media.alt}
                          width={72}
                          height={72}
                          loading="lazy"
                        />
                      ) : null}
                      {icon ? (
                        <img
                          className="row-mark"
                          src={icon}
                          alt=""
                          aria-hidden="true"
                          width={18}
                          height={18}
                          loading="lazy"
                        />
                      ) : null}
                      {row.cells[0] ?? ""}
                    </td>
                    <td className="value">{row.cells[1] ?? ""}</td>
                    <td>
                      <span className={verified ? "chip ok" : "chip"}>
                        {verified ? strings.verified : row.status === "expired" ? strings.expired : strings.unconfirmed}
                      </span>
                      {row.observedAt || row.sourceUrl ? (
                        <span className="evid">
                          {row.observedAt ? (
                            <span className="stamp">
                              <StampDate template={strings.stampTemplate} iso={row.observedAt} />
                            </span>
                          ) : null}{" "}
                          {row.sourceUrl ? (
                            <a href={row.sourceUrl} target="_blank" rel="nofollow noopener">
                              {sourceLabel(row.sourceUrl)}
                            </a>
                          ) : (
                            <span>{strings.sourceFallback}</span>
                          )}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {shown === 0 && !tooLong ? (
          <p className="no-match show">{strings.noMatchTemplate.replace("{total}", String(total))}</p>
        ) : null}
      </div>
    </section>
  );
}
