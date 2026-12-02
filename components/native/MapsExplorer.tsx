"use client";

// The maps page's interactive core (parity T8 / D05): a region switcher, a
// legend whose rows are thumb-sized filter toggles with count badges, the
// marker list first, and a decorative board behind it. On phones the legend
// opens in flow at the bottom of the section (toggle above the list, never a
// fixed overlay); on desktop the same panel sits beside the board.

import { useState } from "react";
import {
  CONTAINER_KINDS,
  KEY_TIERS,
  REGIONS,
  keyTierTotal,
  regionContainerTotal,
  regionEnemyTotal,
  type MapId,
  type RegionData,
} from "@/lib/data/game";

type MarkerType = "extraction" | "keys" | "enemies" | "containers" | "dungeon";

const MARKER_TYPES: { id: MarkerType; label: string; color: string }[] = [
  { id: "extraction", label: "Extraction pads", color: "#4e8d6e" },
  { id: "keys", label: "Key tiers", color: "#b98a44" },
  { id: "enemies", label: "Enemy patrols", color: "#c3372e" },
  { id: "containers", label: "Container clusters", color: "#7a6f5c" },
  { id: "dungeon", label: "Dungeon", color: "#6b5fa8" },
];

type Marker = { id: string; type: MarkerType; label: string; note: string };

const COMPASS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

function markersFor(region: RegionData, regionIndex: number): Marker[] {
  const markers: Marker[] = [];
  for (let i = 0; i < region.extractionPoints; i += 1) {
    const sector = COMPASS[i % COMPASS.length];
    markers.push({
      id: `ex-${i}`,
      type: "extraction",
      label: `Dirigible pad · ${sector}${i >= COMPASS.length ? " (outer)" : ""}`,
      note: "Calling it starts a public countdown; the dirigible carries your pack out.",
    });
  }
  KEY_TIERS.forEach((tier) => {
    const count = tier.perMap[regionIndex];
    if (count > 0) {
      markers.push({
        id: `key-${tier.tier}`,
        type: "keys",
        label: `${tier.tier} key caches × ${count}`,
        note: tier.opens,
      });
    }
  });
  markers.push({ id: "en-dreg", type: "enemies", label: `Dregs × ${region.enemies.dreg}`, note: region.threat[0] });
  markers.push({ id: "en-waif", type: "enemies", label: `Waifs × ${region.enemies.waif}`, note: region.threat[1] });
  markers.push({ id: "en-brute", type: "enemies", label: `Brutes × ${region.enemies.brute}`, note: region.threat[2] });
  const densest = [...CONTAINER_KINDS]
    .sort((a, b) => (region.containers[b.key] ?? 0) - (region.containers[a.key] ?? 0))
    .slice(0, 3);
  densest.forEach((kind) => {
    markers.push({
      id: `ct-${kind.key}`,
      type: "containers",
      label: `${kind.label} × ${region.containers[kind.key] ?? 0}`,
      note: "Densest container kinds on this region, from the survey count.",
    });
  });
  markers.push({ id: "dungeon", type: "dungeon", label: region.dungeon.name, note: region.dungeon.note });
  return markers;
}

function colorOf(type: MarkerType): string {
  return MARKER_TYPES.find((entry) => entry.id === type)?.color ?? "#7a6f5c";
}

function boardPosition(index: number, total: number): { x: number; y: number } {
  const angle = index * 2.399963;
  const radius = (0.14 + 0.32 * Math.sqrt((index + 0.5) / Math.max(total, 1))) * 100;
  const x = Math.min(96, Math.max(4, 50 + radius * Math.cos(angle)));
  const y = Math.min(96, Math.max(4, 50 + radius * Math.sin(angle)));
  return { x, y };
}

export function MapsExplorer() {
  const [regionIndex, setRegionIndex] = useState(0);
  const [hidden, setHidden] = useState<Set<MarkerType>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const region = REGIONS[regionIndex];
  const markers = markersFor(region, regionIndex);
  const visible = markers.filter((marker) => !hidden.has(marker.type));
  const summary = `${region.extractionPoints} extraction pads · ${regionContainerTotal(region).toLocaleString("en-US")} containers · ${regionEnemyTotal(region)} named hostiles · dungeon: ${region.dungeon.name}`;

  function toggle(type: MarkerType) {
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  return (
    <div className="maps-explorer">
      <div className="region-tabs" role="group" aria-label="Choose a region">
        {REGIONS.map((entry, index) => (
          <button
            key={entry.id as MapId}
            type="button"
            className={index === regionIndex ? "region-tab region-tab-on" : "region-tab"}
            aria-pressed={index === regionIndex}
            onClick={() => setRegionIndex(index)}
          >
            <span className="region-name">{entry.name}</span>
            <span className="region-sub">{entry.dungeon.name}</span>
          </button>
        ))}
      </div>
      <p className="explorer-summary" aria-live="polite">
        {region.tagline} {summary}.
      </p>
      <button
        type="button"
        className="legend-toggle"
        aria-expanded={drawerOpen}
        aria-controls="map-legend-panel"
        onClick={() => setDrawerOpen(!drawerOpen)}
      >
        {drawerOpen ? "Hide legend & filters" : "Legend & filters"}
      </button>
      <div className={drawerOpen ? "legend-panel open" : "legend-panel"} id="map-legend-panel">
        <div className="panel-title-row">
          <p className="panel-title">Legend &amp; filters</p>
        </div>
        <div className="filter-chips">
          {MARKER_TYPES.map((type) => {
            const on = !hidden.has(type.id);
            const count = markers.filter((marker) => marker.type === type.id).length;
            return (
              <button
                key={type.id}
                type="button"
                className={on ? "chip chip-on" : "chip chip-off"}
                aria-pressed={on}
                onClick={() => toggle(type.id)}
              >
                <span className="dot" style={{ background: type.color }} aria-hidden="true" />
                {type.label} <span className="chip-count">{count}</span>
              </button>
            );
          })}
        </div>
        <p className="panel-note">
          Tap a legend row to filter the list. Counts are ours — walked and counted in the open-beta build (see{" "}
          <a href="/methodology/">how we verify</a>).
        </p>
      </div>
      <ol className="marker-list">
        {visible.map((marker) => (
          <li key={marker.id} className="marker-row" data-type={marker.type}>
            <span className="dot" style={{ background: colorOf(marker.type) }} aria-hidden="true" />
            <span className="marker-label">{marker.label}</span>
            <span className="marker-note">{marker.note}</span>
          </li>
        ))}
        {visible.length === 0 ? (
          <li className="marker-empty">Every filter is off. Turn a legend row back on to see markers.</li>
        ) : null}
      </ol>
      <div className="map-board" aria-hidden="true">
        <svg className="board-svg" viewBox="0 0 400 300" role="presentation">
          <g className="board-grid">
            <line x1="100" y1="0" x2="100" y2="300" />
            <line x1="200" y1="0" x2="200" y2="300" />
            <line x1="300" y1="0" x2="300" y2="300" />
            <line x1="0" y1="100" x2="400" y2="100" />
            <line x1="0" y1="200" x2="400" y2="200" />
          </g>
          <path
            className="board-land"
            d="M38 262 C84 208 118 214 168 156 C214 102 262 62 332 42 L372 64 C344 122 322 154 282 204 C238 260 176 284 112 288 Z"
          />
          <path className="board-trail board-trail-a" d="M64 84 C120 96 158 84 214 72 C270 60 320 74 366 62" />
          <path className="board-trail board-trail-b" d="M330 218 C296 234 252 246 198 252 C150 257 108 268 74 278" />
          <g className="board-compass" transform="translate(368 30)">
            <line x1="0" y1="14" x2="0" y2="-10" />
            <path className="board-needle" d="M0 -12 L4.5 -4 L-4.5 -4 Z" />
            <text className="board-tick" x="0" y="28" textAnchor="middle">N</text>
          </g>
          <text className="board-note" x="12" y="290">Sketch — not to scale; use the list</text>
          {visible.map((marker, index) => {
            const { x, y } = boardPosition(index, visible.length);
            const cx = Math.round((x / 100) * 400);
            const cy = Math.round((y / 100) * 300);
            return (
              <g key={marker.id}>
                <circle className="board-pin" cx={cx} cy={cy} r="7" style={{ fill: colorOf(marker.type) }} />
                <circle className="board-pin-core" cx={cx} cy={cy} r="2" />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
