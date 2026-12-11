"use client";

import { useMemo, useRef, useState } from "react";
import { ITEMS, ITEM_CATEGORIES, type Item } from "@/lib/data/items";
import { REGIONS, containerShare, type RegionData } from "@/lib/data/game";
import { cellsMatch, useSlashFocus } from "@/lib/search";
import { formatDate } from "./SectionList";

const VERDICTS = ["Bring it", "Situational", "Skip it"] as const;

/** Newest per-row checked date in the compendium — the table stamps it. */
const ITEMS_LAST_CHECKED = ITEMS.reduce((max, item) => (item.observedAt > max ? item.observedAt : max), "");

function searchCells(item: Item): string[] {
  return [
    item.name,
    item.category,
    item.rarity,
    item.oneLiner,
    item.worthIt.verdict,
    item.worthIt.why,
    ...item.containers,
    ...item.landmarks.flatMap((entry) => entry.places),
  ];
}

function shareCell(item: Item, region: RegionData): string {
  if (item.containers.length === 0) return "Crafted";
  const share = containerShare(region, item.containers);
  return `${share.count} · ${share.pct}%`;
}

export function ItemsSearch() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [verdict, setVerdict] = useState("All");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useSlashFocus(inputRef);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ITEMS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (verdict !== "All" && item.worthIt.verdict !== verdict) return false;
      if (!needle) return true;
      return cellsMatch(searchCells(item), needle);
    });
  }, [query, category, verdict]);

  return (
    <div className="table-tool" data-state="ready">
      <div className="search-row">
        <label className="field">
          <span className="field-label">Search the compendium</span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            placeholder={'Try "belier", "kevlar" or "heal"'}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby="items-search-hint items-search-count"
          />
        </label>
        <label className="field field-select">
          <span className="field-label">Class</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="All">All classes</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
        <label className="field field-select">
          <span className="field-label">Verdict</span>
          <select value={verdict} onChange={(event) => setVerdict(event.target.value)}>
            <option value="All">Any verdict</option>
            {VERDICTS.map((verdictValue) => (
              <option key={verdictValue} value={verdictValue}>{verdictValue}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="tool-hint" id="items-search-hint">
        Press <kbd>/</kbd> to jump to the search. Synonyms match: <em>kevlar</em> finds armour, <em>specs</em> finds stat rows, <em>heal</em> finds medical.
      </p>
      <p className="tool-count" id="items-search-count" aria-live="polite">
        Showing <strong>{filtered.length}</strong> of {ITEMS.length} catalogued items.
        {query.trim() !== "" && filtered.length === 0 ? " Nothing matches — try a shorter word or clear the filters." : ""}
      </p>
      <div className="table-wrap">
        <table className="data-table items-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Class</th>
              <th scope="col">Rarity</th>
              <th scope="col">Worth carrying</th>
              <th scope="col">Sarlat share</th>
              <th scope="col">Jacques share</th>
              <th scope="col">Sombre share</th>
              <th scope="col">Checked</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.slug}>
                <th scope="row"><a href={`/items/${item.slug}/`}>{item.name}</a></th>
                <td>{item.category}</td>
                <td>{item.rarity}</td>
                <td>{item.worthIt.verdict}</td>
                {REGIONS.map((region) => (
                  <td key={region.id}>{shareCell(item, region)}</td>
                ))}
                <td>
                  <span className={`status-chip status-${item.status}`}>{item.status === "working" ? "Verified" : "Unconfirmed"}</span>
                  <span className="row-meta">{formatDate(item.observedAt)}</span>
                </td>
                <td><a className="source-link" href={item.sourceUrl} rel="noopener">Source</a></td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr><td colSpan={9}>No item matches that search — clear the filters to see all {ITEMS.length} entries.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="table-note">
        Catalogue last checked {formatDate(ITEMS_LAST_CHECKED)}; each row's Source link opens the page its figures were read on.
      </p>
    </div>
  );
}
