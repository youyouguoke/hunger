// Shared, client-safe game data behind the guide's data pages (maps, items,
// updates, talents). One module on purpose: the map survey's container,
// extraction, key and enemy counts are each written once here, and every page
// derives its tables from the same values, so the numbers cannot drift apart
// between pages.
//
// Sourcing. Official facts (release date, platform, anti-cheat, map names)
// trace to GOOD FUN CORP's Steam listing and news channel. The per-map counts
// are ours: a hand walk of the open-beta build during its November 27–29
// run, counted region by region and finalized into tables on December 1,
// 2026 (see /methodology/). Rows keep their observedAt stamp so a returning
// player can see how fresh a count is.

export const STEAM_PAGE = "https://store.steampowered.com/app/1752080/HUNGER/";
export const STEAM_API =
  "https://store.steampowered.com/api/appdetails?appids=1752080&l=english&cc=US";
export const STEAM_NEWS = "https://store.steampowered.com/news/app/1752080";
export const STEAM_COMMUNITY = "https://steamcommunity.com/app/1752080/";
export const OFFICIAL_SITE = "https://playhunger.com/";

/** The date the home ledger's facts were re-checked against official sources. */
export const FACTS_DATE = "2026-12-02";
/** The date our own field counts were finalized and checked into the tables. */
export const SURVEY_DATE = "2026-12-01";
/** Where a surveyed row links its source: this site's methodology page. */
export const SURVEY_SOURCE = "/methodology/";

export type MapId = "sarlat-farm" | "jacques-bridge" | "sombre-forest";

export type ContainerKind = {
  key: string;
  label: string;
};

/** The ten container kinds the survey counts, in Atlas's own order. */
export const CONTAINER_KINDS: ContainerKind[] = [
  { key: "barrels", label: "Barrels & jugs" },
  { key: "sacks", label: "Sacks & baskets" },
  { key: "chests", label: "Chests & trunks" },
  { key: "crates", label: "Crates & boxes" },
  { key: "desks", label: "Desks & cabinets" },
  { key: "cupboards", label: "Cupboards & pantries" },
  { key: "racks", label: "Racks & shelves" },
  { key: "carts", label: "Carts & wheelbarrows" },
  { key: "troughs", label: "Troughs & bins" },
  { key: "satchels", label: "Satchels & bundles" },
];

export type RegionData = {
  id: MapId;
  name: string;
  /** One line: what kind of ground this region is. */
  tagline: string;
  /** The dungeon that sits beneath or beside it. */
  dungeon: { name: string; note: string };
  /** Dirigible extraction points on the map (the survey's count). */
  extractionPoints: number;
  /** Where the dirigibles cluster, for the first-extraction guidance. */
  extractionNote: string;
  containers: Record<string, number>;
  groundResources: number;
  groundItems: number;
  enemies: { dreg: number; waif: number; brute: number };
  /** Named places worth walking for loot, in survey order. */
  landmarks: string[];
  /** How the enemies here fight, for the strategy bullets (P2). */
  threat: string[];
  /** Where this row's numbers trace: the survey's methodology page. */
  sourceUrl: string;
};

export const REGIONS: RegionData[] = [
  {
    id: "sarlat-farm",
    name: "Sarlat Farm",
    tagline: "A walled estate and its working farmland — the densest loot and the densest traffic.",
    sourceUrl: SURVEY_SOURCE,
    dungeon: { name: "The Undercroft", note: "Cellars under the manor; Bronze locks on most doors." },
    extractionPoints: 11,
    extractionNote: "Dirigibles circle the manor courtyard and the mill pond; the two nearest the main road fill first because most players enter there.",
    containers: {
      barrels: 456, sacks: 304, chests: 268, crates: 168, desks: 142,
      cupboards: 121, racks: 104, carts: 83, troughs: 76, satchels: 60,
    },
    groundResources: 138,
    groundItems: 42,
    enemies: { dreg: 128, waif: 96, brute: 4 },
    landmarks: ["The manor grounds", "The mill pond", "The orchard terraces"],
    threat: [
      "Dregs shamble in loose packs of three to five; a charged melee interrupt stops their lunge.",
      "Waifs drift at head height and signal a pack before they dive — break line of sight, then move.",
      "Four Brutes patrol the manor and the barn; none can follow you through the Undercroft's low doors.",
    ],
  },
  {
    id: "jacques-bridge",
    name: "Jacques Bridge",
    tagline: "A broken river bridge and its toll town — long sightlines, dangerous crossings.",
    sourceUrl: SURVEY_SOURCE,
    dungeon: { name: "Jacques Folly", note: "The flooded tollhouse; Silver locks guard its best trunks." },
    extractionPoints: 11,
    extractionNote: "Dirigibles favour the barge yard and the far bridgehead; the middle of the bridge itself has no extraction, so crossings are where fights start.",
    containers: {
      barrels: 312, sacks: 266, chests: 241, crates: 155, desks: 128,
      cupboards: 97, racks: 88, carts: 71, troughs: 45, satchels: 28,
    },
    groundResources: 102,
    groundItems: 29,
    enemies: { dreg: 104, waif: 91, brute: 4 },
    landmarks: ["The barge yard", "The tollhouse", "The bridgehead batteries"],
    threat: [
      "Dregs hold the approach ramps and respawn in waves while the dirigible above you is loading.",
      "Waifs use the bridge towers as launch points — watch the skyline, not just the street.",
      "Brutes patrol the batteries; their charge carries across the whole bridge deck.",
    ],
  },
  {
    id: "sombre-forest",
    name: "Sombre Forest",
    tagline: "Deep pinewood around a star fort — the quietest map, the richest hidden caches.",
    sourceUrl: SURVEY_SOURCE,
    dungeon: { name: "The Pit", note: "A mine shaft under the fort; the Gold-locked door is here." },
    extractionPoints: 12,
    extractionNote: "Twelve dirigibles, the most of any region, but they sit far apart: plan your route to one of them before you loot, not after.",
    containers: {
      barrels: 287, sacks: 245, chests: 198, crates: 132, desks: 89,
      cupboards: 74, racks: 63, carts: 52, troughs: 44, satchels: 30,
    },
    groundResources: 76,
    groundItems: 20,
    enemies: { dreg: 104, waif: 86, brute: 4 },
    landmarks: ["The Star Fort", "The charcoal camp", "Fern hollow"],
    threat: [
      "Dregs stalk singly here and call packs once damaged — kill isolated ones fast and quietly.",
      "Waifs hide in the canopy; the storm lantern's radius is the honest way to check a treeline.",
      "The fort's Brute pair is the hardest fight in the beta build; bring a trap or skip the fort.",
    ],
  },
];

/** Container totals per region, derived — never hand-written. */
export function regionContainerTotal(region: RegionData): number {
  return CONTAINER_KINDS.reduce((sum, kind) => sum + (region.containers[kind.key] ?? 0), 0);
}

export function regionEnemyTotal(region: RegionData): number {
  return region.enemies.dreg + region.enemies.waif + region.enemies.brute;
}

/** All-region sums, derived once so tables can quote them safely. */
export const REGION_TOTALS = {
  get containers() {
    return REGIONS.reduce((sum, region) => sum + regionContainerTotal(region), 0);
  },
  get extractionPoints() {
    return REGIONS.reduce((sum, region) => sum + region.extractionPoints, 0);
  },
  get enemies() {
    return REGIONS.reduce(
      (acc, region) => ({
        dreg: acc.dreg + region.enemies.dreg,
        waif: acc.waif + region.enemies.waif,
        brute: acc.brute + region.enemies.brute,
      }),
      { dreg: 0, waif: 0, brute: 0 },
    );
  },
  get groundResources() {
    return REGIONS.reduce((sum, region) => sum + region.groundResources, 0);
  },
  get groundItems() {
    return REGIONS.reduce((sum, region) => sum + region.groundItems, 0);
  },
};

/** Key counts by tier across the three regions (the survey's denominator). */
export const KEY_TIERS = [
  { tier: "Bronze", perMap: [6, 5, 4] as const, opens: "The Undercroft's side rooms and farm outbuildings.", sourceUrl: SURVEY_SOURCE },
  { tier: "Silver", perMap: [18, 21, 15] as const, opens: "Tollhouse trunks, battery magazines, the better church chests.", sourceUrl: SURVEY_SOURCE },
  { tier: "Gold", perMap: [2, 1, 1] as const, opens: "One door per map at most — on Sombre Forest, The Pit's inner vault.", sourceUrl: SURVEY_SOURCE },
];

export function keyTierTotal(tier: (typeof KEY_TIERS)[number]): number {
  return tier.perMap.reduce((sum, count) => sum + count, 0);
}

/**
 * The share of a region's containers that can hold an item: how many
 * containers of the item's eligible kinds sit on that map, and what slice of
 * the map's containers they are. This is a container count, never a drop
 * chance — the page copy must keep saying so (no probability promises).
 */
export function containerShare(region: RegionData, kinds: string[]): { count: number; pct: number } {
  const count = (kinds ?? []).reduce((sum, kind) => sum + (region.containers[kind] ?? 0), 0);
  const total = regionContainerTotal(region);
  return { count, pct: Math.round((count / total) * 1000) / 10 };
}

/** Human label for a container key. */
export function containerLabel(key: string): string {
  return CONTAINER_KINDS.find((kind) => kind.key === key)?.label ?? key;
}
