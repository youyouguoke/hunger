// Derived per-item "key stat" and compendium-level aggregates behind /items/.
// Everything here reads the same ITEMS array the compendium table renders, so
// the glance numbers and the Key stat column can never disagree with the rows
// (the way the 631-vs-514 prose slip once did). Nothing is estimated: when a
// value has no number in it, sort is null and the row simply sinks in a sort.
import { ITEMS, type Item, type ItemStat } from "@/lib/data/items";

export type KeyStat = {
  /** The stat's own label, shown under the value ("Damage", "Healing", …). */
  label: string;
  /** The measured value exactly as the survey recorded it. */
  value: string;
  /** Numeric form for sorting; null when the recorded value has no number. */
  sort: number | null;
};

/** First number in a recorded value; "4 × 9 pellets" multiplies out to 36. */
function leadNumber(value: string): number | null {
  const cross = /(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)/.exec(value);
  if (cross) return Number(cross[1]) * Number(cross[2]);
  const first = /(\d+(?:\.\d+)?)/.exec(value);
  return first ? Number(first[1]) : null;
}

function pick(stats: ItemStat[], labels: string[]): ItemStat | undefined {
  for (const label of labels) {
    const found = stats.find((stat) => stat.label === label);
    if (found) return found;
  }
  return undefined;
}

/** A tourniquet heals 0: its job line ("Stops: heavy bleed") is what matters. */
function healingStat(stats: ItemStat[]): ItemStat | undefined {
  const healing = pick(stats, ["Healing"]);
  if (healing && healing.value.trim() !== "0") return healing;
  return pick(stats, ["Stops"]) ?? healing;
}

/**
 * The one headline number per item, the way a player asks for it: damage for
 * weapons, blast for traps, shots/charges for ammunition, healing for
 * medical, protection or capacity for armour, and the first meaningful line
 * for tools and materials. Falls back to the first recorded stat so every row
 * shows something real; never invents a value.
 */
export function keyStat(item: Item): KeyStat {
  const stats = item.stats;
  const chosen =
    item.category === "Ranged weapon" || item.category === "Melee weapon"
      ? pick(stats, ["Damage"])
      : item.category === "Trap & explosive"
        ? pick(stats, ["Blast damage", "Damage"])
        : item.category === "Ammunition"
          ? pick(stats, ["Shots", "Charges", "Load"])
          : item.category === "Medical"
            ? healingStat(stats)
            : item.category === "Armor & carry"
              ? pick(stats, ["Torso armour", "Carry capacity"])
              : stats.find((stat) => stat.label !== "Weight") ?? stats[0];
  if (!chosen) return { label: "—", value: "—", sort: null };
  // A mixed load ("1 ball + 3 pellets") has no single number to sort by.
  if (chosen.label === "Load") {
    return { label: chosen.label, value: chosen.value, sort: null };
  }
  return { label: chosen.label, value: chosen.value, sort: leadNumber(chosen.value) };
}

export type ItemsGlance = {
  total: number;
  measured: number;
  bring: number;
  unconfirmed: number;
};

/** Compendium totals, counted from ITEMS itself so they cannot drift. */
export function itemsGlance(): ItemsGlance {
  let measured = 0;
  let bring = 0;
  let unconfirmed = 0;
  for (const item of ITEMS) {
    if (keyStat(item).sort !== null) measured += 1;
    if (item.worthIt.verdict === "Bring it") bring += 1;
    if (item.status === "unconfirmed") unconfirmed += 1;
  }
  return { total: ITEMS.length, measured, bring, unconfirmed };
}
