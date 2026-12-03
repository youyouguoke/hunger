// Client-safe search helpers shared by the home ledger and the data tables
// (items, talents, maps): synonym expansion so "specs" finds the memory row,
// "kevlar" finds Armour Plate, plus the "/" keyboard focus the parity
// contract calls for. Pure functions and one hook — no imports that would
// drag server code into a client bundle.

import { useEffect, type RefObject } from "react";

/**
 * Query word → the words that mean the same thing on this site. Both the
 * typed word and every expansion are tried against each row's cells, so
 * "kevlar" matches "Armour Plate" and "specs" matches the 16 GB RAM row.
 */
export const SYNONYMS: Record<string, string[]> = {
  specs: ["system requirements", "ram", "memory", "storage", "graphics", "directx"],
  requirements: ["ram", "memory", "storage", "graphics", "directx", "minimum"],
  ram: ["memory", "specs"],
  memory: ["ram", "specs"],
  storage: ["gb", "specs", "disk"],
  graphics: ["gpu", "directx", "specs"],
  gpu: ["graphics", "directx"],
  kevlar: ["armour plate", "armor plate", "cuirass", "buff coat"],
  armor: ["armour", "cuirass", "buff coat", "armour plate"],
  armour: ["armor", "cuirass", "buff coat", "armour plate"],
  guns: ["weapon", "flintlock", "musket", "pistol", "blunderbuss", "belier"],
  weapons: ["weapon", "flintlock", "musket", "pistol", "sabre", "mace"],
  gun: ["weapon", "musket", "pistol"],
  heal: ["bandage", "salve", "tourniquet", "medical"],
  healing: ["bandage", "salve", "tourniquet"],
  meds: ["bandage", "salve", "tourniquet", "medical"],
  keys: ["bronze", "silver", "gold", "lock"],
  key: ["bronze", "silver", "gold", "lockpick"],
  extraction: ["dirigible", "leave", "exit", "withdraw"],
  exit: ["extraction", "dirigible"],
  maps: ["sarlat", "jacques", "sombre", "region"],
  map: ["sarlat", "jacques", "sombre"],
  enemies: ["dreg", "waif", "brute"],
  enemy: ["dreg", "waif", "brute"],
  eac: ["anti-cheat", "easy anti-cheat"],
  wipe: ["progress", "persist", "reset"],
  price: ["cost", "paid", "money", "charge"],
  cost: ["price", "paid"],
  free: ["no account", "no sign-up", "charge"],
  party: ["solo", "duo", "trio", "co-op"],
  hub: ["chateau", "social", "marketplace"],
  talents: ["skill", "node", "tree", "perk"],
  talent: ["skill", "node", "perk"],
  perks: ["talent", "skill", "node"],
  build: ["talent", "skill", "loadout"],
  loot: ["containers", "chests", "barrels", "sacks"],
  containers: ["chests", "barrels", "crates", "sacks"],
  crafting: ["recipe", "craft", "materials", "gunsmith", "artificer"],
  craft: ["crafting", "recipe", "materials"],
  recipe: ["crafting", "materials"],
  traps: ["fougasse", "artificer", "explosives"],
  explosives: ["fougasse", "artificer", "powder"],
  update: ["patch", "missive", "patch notes"],
  patch: ["update", "missive"],
  official: ["steam", "good fun corp", "playhunger"],
  voice: ["proximity", "chat"],
  levels: ["level cap", "progress", "100"],
  level: ["level cap", "progress"],
};

/** Lowercase the query, drop punctuation, and expand it into search terms. */
export function expandQuery(rawQuery: string): string[] {
  const needle = rawQuery.trim().toLowerCase().replace(/["'’]/g, "");
  if (!needle) return [];
  const terms = new Set<string>([needle]);
  for (const extra of SYNONYMS[needle] ?? []) terms.add(extra.toLowerCase());
  // A multi-word query also tries its last word ("field bandage" → "bandage").
  const words = needle.split(/\s+/).filter(Boolean);
  if (words.length > 1) {
    for (const word of words) {
      terms.add(word);
      for (const extra of SYNONYMS[word] ?? []) terms.add(extra.toLowerCase());
    }
  }
  return [...terms];
}

/** True when any cell contains any of the expanded terms. */
export function cellsMatch(cells: string[], rawQuery: string): boolean {
  const terms = expandQuery(rawQuery);
  if (!terms.length) return true;
  // Fold diacritics on both sides so a visitor typing "belier" from the
  // placeholder hint finds "Bélier (Brute ram)" — plain ASCII for accented names.
  const fold = (value: string) =>
    String(value ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const haystacks = cells.map(fold);
  return terms.some((term) => haystacks.some((cell) => cell.includes(fold(term))));
}

/**
 * "/" anywhere on the page focuses the search field — unless the visitor is
 * already typing in a field, and never when a modifier key is held.
 */
export function useSlashFocus(ref: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName.toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable) return;
      }
      const field = ref.current;
      if (!field) return;
      event.preventDefault();
      field.focus();
      field.select();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ref]);
}
