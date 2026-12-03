"use client";

import { useMemo, useRef, useState } from "react";
import { ITEMS, ITEM_CATEGORIES, type Item } from "@/lib/data/items";
import { REGIONS, containerShare, type RegionData } from "@/lib/data/game";
import { cellsMatch, useSlashFocus } from "@/lib/search";
import { formatDate } from "./SectionList";
import { itemsGlance, keyStat } from "@/lib/data/item-stats";

const VERDICTS = ["Bring it", "Situational", "Skip it"] as const;
const GLANCE = itemsGlance();

type SortKey =
  | "name"
  | "keystat"
  | "category"
  | "rarity"
  | "verdict"
  | "sarlat-farm"
  | "jacques-bridge"
  | "sombre-forest"
  | "checked";

const RARITY_RANK: Record<string, number> = {
  Common: 0,
  Uncommon: 1,
  Rare: 2,
  Epic: 3,
  Legendary: 4,
};

const VERDICT_RANK: Record<string, number> = {
  "Skip it": 0,
  Situational: 1,
  "Bring it": 2,
};

const HEADERS: { key: SortKey; label: string; hint?: string }[] = [
  { key: "name", label: "Item" },
  { key: "keystat", label: "Key stat", hint: "The headline number a carry decision turns on" },
  { key: "category", label: "Class" },
  { key: "rarity", label: "Rarity" },
  { key: "verdict", label: "Verdict", hint: "The survey's carry call: Bring it, Situational or Skip it" },
  { key: "sarlat-farm", label: "Sarlat", hint: "Sarlat Farm — containers the item is eligible in, and their share of the region's containers" },
  { key: "jacques-bridge", label: "Jacques", hint: "Jacques Bridge — containers the item is eligible in, and their share of the region's containers" },
  { key: "sombre-forest", label: "Sombre", hint: "Sombre Forest — containers the item is eligible in, and their share of the region's containers" },
  { key: "checked", label: "Checked", hint: "Verification status and the date it was last checked" },
];

function searchCells(item: Item): string[] {
  return [
    item.name,
    item.slug,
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

function sortValue(item: Item, key: SortKey): string | number | null {
  switch (key) {
    case "name":
      return item.name;
    case "keystat":
      return keyStat(item).sort;
    case "category":
      return item.category;
    case "rarity":
      return RARITY_RANK[item.rarity] ?? 0;
    case "verdict":
      return VERDICT_RANK[item.worthIt.verdict] ?? 0;
    case "checked":
      return item.observedAt;
    default: {
      const region = REGIONS.find((entry) => entry.id === key);
      if (!region || item.containers.length === 0) return null;
      return containerShare(region, item.containers).count;
    }
  }
}

export function ItemsSearch() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [verdict, setVerdict] = useState("All");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  useSlashFocus(inputRef);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = ITEMS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (verdict !== "All" && item.worthIt.verdict !== verdict) return false;
      if (!needle) return true;
      return cellsMatch(searchCells(item), needle);
    });
    if (!sort) return rows;
    return [...rows].sort((a, b) => {
      const av = sortValue(a, sort.key);
      const bv = sortValue(b, sort.key);
      // Rows without a number for the chosen column keep last place either way.
      if (av === null || bv === null) {
        if (av === null && bv === null) return a.name.localeCompare(b.name);
        return av === null ? 1 : -1;
      }
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return cmp !== 0 ? cmp * sort.dir : a.name.localeCompare(b.name);
    });
  }, [query, category, verdict, sort]);

  function toggleSort(key: SortKey) {
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: 1 };
      return current.dir === 1 ? { key, dir: -1 } : null;
    });
  }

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
        Press <kbd>/</kbd> to jump to the search. Click a column heading to sort by it — click again for the reverse order, a third time back to survey order. Synonyms match: <em>kevlar</em> finds armour, <em>specs</em> finds stat rows, <em>heal</em> finds medical.
      </p>
      <p className="tool-count" id="items-search-count" aria-live="polite">
        Showing <strong>{filtered.length}</strong> of {ITEMS.length} catalogued items.
        {query.trim() !== "" && filtered.length === 0 ? " Nothing matches — try a shorter word or clear the filters." : ""}
      </p>
      <figure className="stat-glance">
        <figcaption className="stat-glance-caption">
          The compendium&apos;s numbers at a glance — counted from the same survey rows below, nothing estimated.
        </figcaption>
        <dl className="stat-glance-list">
          <div className="stat-glance-item">
            <dt>Items catalogued</dt>
            <dd>{GLANCE.total}</dd>
          </div>
          <div className="stat-glance-item">
            <dt>Carry a measured key stat</dt>
            <dd>{GLANCE.measured}</dd>
          </div>
          <div className="stat-glance-item">
            <dt>&ldquo;Bring it&rdquo; verdicts</dt>
            <dd>{GLANCE.bring}</dd>
          </div>
          <div className="stat-glance-item">
            <dt>Rows still unconfirmed</dt>
            <dd>{GLANCE.unconfirmed}</dd>
          </div>
        </dl>
      </figure>
      <div className="table-wrap">
        <table className="data-table items-table">
          <thead>
            <tr>
              {HEADERS.map((head) => {
                const active = sort !== null && sort.key === head.key;
                const dir = sort?.dir ?? 1;
                return (
                  <th
                    key={head.key}
                    scope="col"
                    title={head.hint}
                    aria-sort={active ? (dir === 1 ? "ascending" : "descending") : undefined}
                  >
                    <button
                      type="button"
                      className={`th-sort${active ? " th-sort-active" : ""}`}
                      onClick={() => toggleSort(head.key)}
                    >
                      {head.label}
                      <span className="sort-mark" aria-hidden="true">
                        {active ? (dir === 1 ? "▲" : "▼") : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const ks = keyStat(item);
              return (
                <tr key={item.slug}>
                  <th scope="row"><a href={`/items/${item.slug}/`}>{item.name}</a></th>
                  <td className="key-stat">
                    <span className="key-stat-value">{ks.value}</span>
                    <span className="key-stat-label">{ks.label}</span>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.rarity}</td>
                  <td>{item.worthIt.verdict}</td>
                  {REGIONS.map((region) => (
                    <td key={region.id} className="region-cell">{shareCell(item, region)}</td>
                  ))}
                  <td>
                    <span className={`status-chip status-${item.status}`}>{item.status === "working" ? "Verified" : "Unconfirmed"}</span>
                    <span className="row-meta">{formatDate(item.observedAt)}</span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 ? (
              <tr><td colSpan={9}>No item matches that search — clear the filters to see all {ITEMS.length} entries.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
