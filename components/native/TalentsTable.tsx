"use client";

import { useMemo, useRef, useState } from "react";
import { TALENTS, TALENTS_LAST_CHECKED, tierLevel, type TalentNode } from "@/lib/data/talents";
import { cellsMatch, useSlashFocus } from "@/lib/search";
import { formatDate } from "./SectionList";

function talentCells(node: TalentNode): string[] {
  return [node.name, node.effect, node.branch, String(node.tier), node.status];
}

export function TalentsTable() {
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState("All");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useSlashFocus(inputRef);

  const families = useMemo(() => Array.from(new Set(TALENTS.map((node) => node.branch))), []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return TALENTS.filter((node) => {
      if (branch !== "All" && node.branch !== branch) return false;
      if (!needle) return true;
      return cellsMatch(talentCells(node), needle);
    });
  }, [query, branch]);

  const unconfirmed = filtered.filter((node) => node.status === "unconfirmed").length;

  return (
    <div className="table-tool" data-state="ready">
      <div className="search-row">
        <label className="field">
          <span className="field-label">Search talents</span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder={'Try "reload", "stamina" or "powder"'}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby="talents-hint talents-count"
          />
        </label>
        <div className="branch-chips" role="group" aria-label="Filter by mastery family">
          <button
            type="button"
            className={branch === "All" ? "chip chip-on" : "chip chip-off"}
            aria-pressed={branch === "All"}
            onClick={() => setBranch("All")}
          >
            All
          </button>
          {families.map((name) => (
            <button
              key={name}
              type="button"
              className={branch === name ? "chip chip-on" : "chip chip-off"}
              aria-pressed={branch === name}
              onClick={() => setBranch(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="tool-hint" id="talents-hint">
        Press <kbd>/</kbd> to jump to the search. Synonyms match: <em>kevlar</em> finds armour nodes, <em>heal</em> finds the medical ones.
      </p>
      <p className="tool-count" id="talents-count" aria-live="polite">
        Showing <strong>{filtered.length}</strong> of {TALENTS.length} nodes
        {unconfirmed > 0 ? <> · {unconfirmed} flagged <em>unconfirmed</em></> : null}.
        {query.trim() !== "" && filtered.length === 0 ? " Nothing matches — try a shorter word or clear the family filter." : ""}
      </p>
      <div className="table-wrap">
        <table className="data-table talents-table">
          <thead>
            <tr>
              <th scope="col">Family</th>
              <th scope="col">Tier gate</th>
              <th scope="col">Node</th>
              <th scope="col">What it actually changes</th>
              <th scope="col">Checked</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((node) => (
              <tr key={node.id}>
                <td>{node.branch}</td>
                <td>Level {tierLevel(node.tier)}</td>
                <th scope="row">{node.name}</th>
                <td>{node.effect}</td>
                <td>
                  <span className={`status-chip status-${node.status}`}>{node.status === "working" ? "Verified" : "Unconfirmed"}</span>
                </td>
                <td><a className="source-link" href={node.sourceUrl}>Source</a></td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr><td colSpan={6}>No talent matches that search — clear the filters to see all {TALENTS.length} nodes.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="table-note">
        Node facts last checked {formatDate(TALENTS_LAST_CHECKED)} — each row&apos;s Source link opens the official Steam news channel.
      </p>
    </div>
  );
}
