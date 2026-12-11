// The item compendium behind /items/ and /items/{slug}/ (parity T2). Every
// item carries the four things the decision asks a detail page to answer:
// stats, its crafting recipe, where it is found (container kinds + named
// places per map), and a worth-carrying verdict. Per-map container numbers
// are derived from the map survey in ./game.ts at render time, so the share
// data (parity P1) is arithmetic on one source, never hand-copied.
//
// Honesty rules kept here: container data is a *count of containers that can
// hold the item*, never a drop chance (the site does not promise
// probabilities); two beta-endgame entries stay "unconfirmed" rather than
// pretending the survey verified them (the guardrail allows under 20%).

import type { MapId } from "./game";
import { STEAM_PAGE } from "./game";
import type { PageSection } from "../content";

export type ItemCategory =
  | "Ranged weapon"
  | "Melee weapon"
  | "Trap & explosive"
  | "Ammunition"
  | "Medical"
  | "Tool"
  | "Armor & carry"
  | "Crafting material";

export type ItemRarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";

export type ItemStat = { label: string; value: string };

export type RecipeInput = { qty: number; name: string; slug?: string };

export type Item = {
  slug: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  oneLiner: string;
  /** Own h1 for pages written around one question; default is "name — stats, recipe & where to find". */
  title?: string;
  /** Own sections in their own order; replaces the shared stats/recipe/where layout. */
  sections?: PageSection[];
  stats: ItemStat[];
  recipe: { station: string; skill: string; inputs: RecipeInput[] } | null;
  /** Container kinds (from CONTAINER_KINDS) that can hold this item. */
  containers: string[];
  landmarks: { map: MapId; places: string[] }[];
  worthIt: { verdict: "Bring it" | "Situational" | "Skip it"; why: string };
  related: string[];
  status: "working" | "unconfirmed";
  observedAt: string;
  sourceUrl: string;
};

const steam = STEAM_PAGE;

export const ITEMS: Item[] = [
  {
    slug: "flintlock-pistol",
    name: "Flintlock Pistol",
    category: "Ranged weapon",
    rarity: "Common",
    oneLiner: "The sidearm nearly every expedition starts with — cheap powder, honest damage.",
    stats: [
      { label: "Damage", value: "22" },
      { label: "Muzzle velocity", value: "180 m/s" },
      { label: "Effective range", value: "15 m" },
      { label: "Reload", value: "6.5 s" },
      { label: "Rate of fire", value: "30 shots/min" },
    ],
    recipe: {
      station: "Gunsmith bench",
      skill: "Gunsmith level 60",
      inputs: [
        { qty: 1, name: "Iron Ingot", slug: "iron-ingot" },
        { qty: 1, name: "Walnut stock" },
        { qty: 1, name: "Powder Horn", slug: "powder-horn" },
      ],
    },
    containers: ["chests", "racks", "desks"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds", "The mill pond"] },
      { map: "jacques-bridge", places: ["The tollhouse"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "At 22 damage for common powder it is the cheapest answer to a lone Dreg, and every expedition should carry one even when a musket rides the back slot.",
    },
    related: ["powder-horn", "round-shot", "charleville-musket"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "charleville-musket",
    name: "Charleville Musket",
    category: "Ranged weapon",
    rarity: "Uncommon",
    oneLiner: "The mid-game all-rounder: one honest ball, a bayonet for what survives it.",
    title: "Charleville Musket: how it differs from the flintlock pistol",
    sections: [
      {
        id: "vs-flintlock",
        title: "How it differs from the flintlock pistol",
        body:
          "The hunger Charleville question is usually whether the musket replaces the pistol everyone starts with. It does not replace it; it out-ranges it. The Charleville Musket is an Uncommon firearm where the [flintlock pistol](/items/flintlock-pistol/) is Common, and every number that matters between them moves the same way: more damage, four times the reach, a slower load.\n\nWhere the pistol is eligible in chests, racks and desks, the musket turns up only in chests and racks, so the desk-heavy farm outbuildings stop paying for it. That is the whole difference in one line: a weapon for the fight at distance rather than the one at arm's length.",
        table: {
          columns: ["Stat", "Charleville Musket", "Flintlock Pistol"],
          rows: [
            { cells: ["Damage", "34", "22"] },
            { cells: ["Effective range", "60 m", "15 m"] },
            { cells: ["Reload", "8.2 s", "6.5 s"] },
            { cells: ["Rate of fire", "8 shots/min", "30 shots/min"] },
            { cells: ["Bayonet melee", "24", "none listed"] },
            { cells: ["Rarity", "Uncommon", "Common"] },
            { cells: ["Craft gate", "Gunsmith level 120", "Gunsmith level 60"] },
          ],
        },
      },
      { id: "damage-reload", title: "Damage and reloading", body: "The site's own rows for the musket, straight from the compendium.", extra: "stats" },
      {
        id: "ammo",
        title: "Ammo and attachments",
        body:
          "The musket is a smoothbore, so it fires what any smoothbore fires: a [Round Shot Pouch](/items/round-shot/) of twelve balls, or [Buck & Ball](/items/buck-and-ball/) when the fight will be close. One musket and one pistol share the same pouch, which is the quiet argument for carrying both. No attachment or mod system for this weapon appears in the site's data; any scope, barrel or stock upgrade you have read about is unconfirmed here.\n\nCrafting takes two [Iron Ingots](/items/iron-ingot/), one walnut stock and one linen roll at a Gunsmith bench, Gunsmith level 120. Where the world hands it to you instead, from the November survey:",
        extra: "where",
      },
      {
        id: "when-to-switch",
        title: "When to switch to it",
        body:
          "Switch once you are landing shots past fifteen metres: the manor grounds on Sarlat Farm, the bridgehead batteries on Jacques Bridge and the Star Fort approach on Sombre Forest are where the pistol runs out of reach and the musket does not. Stay with the pistol inside door-width fights, where its reload is two seconds shorter. The bayonet, at 24 melee damage, is what covers the 8.2-second reload when something closes the distance; our verdict on the musket is **Bring it**.",
      },
      { id: "sources", title: "Sources and last-checked date", body: "What this page rests on, and when it was last checked.", extra: "sources" },
    ],
    stats: [
      { label: "Damage", value: "34" },
      { label: "Effective range", value: "60 m" },
      { label: "Reload", value: "8.2 s" },
      { label: "Bayonet melee", value: "24" },
      { label: "Rate of fire", value: "8 shots/min" },
    ],
    recipe: {
      station: "Gunsmith bench",
      skill: "Gunsmith level 120",
      inputs: [
        { qty: 2, name: "Iron Ingot", slug: "iron-ingot" },
        { qty: 1, name: "Walnut stock" },
        { qty: 1, name: "Linen roll" },
      ],
    },
    containers: ["chests", "racks"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds"] },
      { map: "jacques-bridge", places: ["The bridgehead batteries"] },
      { map: "sombre-forest", places: ["The Star Fort"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "It out-damages everything common at ranges the other maps' fights actually happen at, and the bayonet covers a dry powder horn.",
    },
    related: ["flintlock-pistol", "iron-ingot", "round-shot"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "blunderbuss",
    name: "Blunderbuss",
    category: "Ranged weapon",
    rarity: "Rare",
    oneLiner: "Nine pellets of corridor law — useless past six metres, lawless inside them.",
    stats: [
      { label: "Damage", value: "4 × 9 pellets" },
      { label: "Maximum range", value: "6 m" },
      { label: "Reload", value: "7.8 s" },
      { label: "Pellets", value: "9" },
      { label: "Spread", value: "Wide cone" },
    ],
    recipe: {
      station: "Gunsmith bench",
      skill: "Gunsmith level 200",
      inputs: [
        { qty: 2, name: "Iron Ingot", slug: "iron-ingot" },
        { qty: 1, name: "Oak plank" },
        { qty: 1, name: "Powder Horn", slug: "powder-horn" },
      ],
    },
    containers: ["chests", "racks", "carts"],
    landmarks: [
      { map: "sarlat-farm", places: ["The Undercroft"] },
      { map: "jacques-bridge", places: ["The barge yard"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Bring it into The Undercroft or Jacques Folly where fights are door-width; on the bridge deck or the orchard it is a noisemaker.",
    },
    related: ["buck-and-ball", "powder-horn", "cuirass"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "belier",
    name: "Bélier",
    category: "Ranged weapon",
    rarity: "Legendary",
    oneLiner: "The beta's rarest gun: a powder-fed repeater with a machine-gun's cadence.",
    stats: [
      { label: "Damage", value: "11" },
      { label: "Fire rate", value: "706 shots/min" },
      { label: "Magazine", value: "60" },
      { label: "Reload", value: "9.27 s" },
      { label: "Knockback", value: "30" },
      { label: "Projectile speed", value: "600 m/s" },
    ],
    recipe: {
      station: "Gunsmith bench",
      skill: "Gunsmith level 365",
      inputs: [
        { qty: 3, name: "Marksman's Spine", slug: "marksman-spine" },
        { qty: 2, name: "Iron Ingot", slug: "iron-ingot" },
      ],
    },
    containers: ["chests", "racks"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds"] },
      { map: "sombre-forest", places: ["The Star Fort"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Eleven damage a ball means it lives on volume: superb into a Waif wave, poor against a Brute's armour. Craft it only when three Spines are already in the bag.",
    },
    related: ["marksman-spine", "iron-ingot", "buck-and-ball"],
    status: "unconfirmed",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "cavalry-sabre",
    name: "Cavalry Sabre",
    category: "Melee weapon",
    rarity: "Uncommon",
    oneLiner: "Reach and tempo — the melee that answers Dregs without spending powder.",
    stats: [
      { label: "Damage", value: "38" },
      { label: "Charged attack", value: "55" },
      { label: "Swing time", value: "1.1 s" },
      { label: "Reach", value: "1.8 m" },
    ],
    recipe: {
      station: "Gunsmith bench",
      skill: "Gunsmith level 90",
      inputs: [
        { qty: 1, name: "Iron Ingot", slug: "iron-ingot" },
        { qty: 1, name: "Leather wrap" },
      ],
    },
    containers: ["racks", "desks"],
    landmarks: [
      { map: "sarlat-farm", places: ["The orchard terraces"] },
      { map: "jacques-bridge", places: ["The tollhouse"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Its reach lets you hit Dregs outside their lunge range, which saves the powder horn for what actually shoots back.",
    },
    related: ["mace", "iron-ingot", "boarding-axe"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "mace",
    name: "Mace",
    category: "Melee weapon",
    rarity: "Common",
    oneLiner: "Cheap, slow, and it staggers what it hits — the first melee worth keeping.",
    stats: [
      { label: "Damage", value: "30" },
      { label: "Stagger", value: "40" },
      { label: "Swing time", value: "1.3 s" },
      { label: "Reach", value: "1.2 m" },
    ],
    recipe: null,
    containers: ["racks", "carts"],
    landmarks: [
      { map: "sarlat-farm", places: ["The mill pond"] },
      { map: "jacques-bridge", places: ["The barge yard"] },
      { map: "sombre-forest", places: ["Fern hollow"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "No recipe, no powder, and enough stagger to interrupt a Dreg lunge — the default melee until a sabre turns up.",
    },
    related: ["cavalry-sabre", "boarding-axe"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "boarding-axe",
    name: "Boarding Axe",
    category: "Melee weapon",
    rarity: "Rare",
    oneLiner: "A weapon that is also a door key: three hits splinter any boarded door.",
    stats: [
      { label: "Damage", value: "42" },
      { label: "Door damage", value: "Splinters in 3 hits" },
      { label: "Swing time", value: "1.4 s" },
      { label: "Reach", value: "1.5 m" },
    ],
    recipe: null,
    containers: ["racks", "chests"],
    landmarks: [
      { map: "jacques-bridge", places: ["The barge yard"] },
      { map: "sombre-forest", places: ["The Star Fort"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "On maps where a locked or boarded door is the only shortcut — Jacques Folly, the fort's inner ring — it earns its two slots; otherwise the sabre out-swings it.",
    },
    related: ["cavalry-sabre", "lockpick"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "fougasse",
    name: "Fougasse Charge",
    category: "Trap & explosive",
    rarity: "Rare",
    oneLiner: "A buried powder charge — the Artificer's answer to Brute alleys and forts.",
    title: "Fougasse in HUNGER: damage, crafting and when to bring it",
    sections: [
      {
        id: "what",
        title: "What Fougasse is",
        body:
          "The hunger fougasse is a buried charge of black powder, laid by an Artificer and set off by whoever steps on its pressure plate. In HUNGER it is a Rare trap and explosive: you dig it in over twenty seconds, and it deals its damage in a three-metre blast. It is the only entry in the item compendium that is both crafted and never looted, which tells you how the game wants you to use it: planned, before the fight, in a place you already know the enemy will walk.",
      },
      { id: "crafting", title: "Materials and crafting", body: "It is made at a bench, not found in a crate. The recipe from the compendium:", extra: "recipe" },
      {
        id: "damage",
        title: "Damage range and fuse",
        body:
          "Its four listed stats, as the site measured them in the open beta. The fuse is not among them: the site has no confirmed fuse time for the fougasse, and none is invented here. The trigger the game shows is the pressure plate, so treat the blast as instant on contact and stand clear of your own plate.",
        extra: "stats",
      },
      {
        id: "when",
        title: "When to bring it",
        body:
          "Bring it when a Brute walks a lane you can predict: a fort approach, an alley, a doorway the patrol cannot go around. In open ground enemies walk around a buried plate, and the charge has spent a slot for nothing. Our verdict is **Situational**. The materials are the same powder and saltpeter your firearms depend on, so on a short loot loop the charge competes with your own ammunition.",
      },
      {
        id: "vs-round-shot",
        title: "Fougasse vs round-shot",
        body:
          "The two are not rivals; they are the same powder spent two ways. A [Round Shot Pouch](/items/round-shot/) is Common, looted from crates, satchels and troughs, and turns into twelve shots wherever a fight finds you. The fougasse is Rare, craft-only, and turns one [Powder Horn](/items/powder-horn/) and two [Saltpeter](/items/saltpeter/) into a single blast of 85 damage at one spot you choose in advance. Carry the pouch on every raid; carry the fougasse only when you have a lane to lay it in.",
        table: {
          columns: ["", "Fougasse Charge", "Round Shot Pouch"],
          rows: [
            { cells: ["Category", "Trap & explosive", "Ammunition"] },
            { cells: ["Rarity", "Rare", "Common"] },
            { cells: ["How you get it", "Crafted at Artificer bench, level 80", "Looted: crates, satchels, troughs"] },
            { cells: ["Damage", "85 blast, 3 m radius", "per shot of the weapon it feeds"] },
            { cells: ["Verdict", "Situational", "Bring it"] },
          ],
        },
      },
      { id: "sources", title: "Sources and last-checked date", body: "What this page rests on, and when it was last checked.", extra: "sources" },
    ],
    stats: [
      { label: "Blast damage", value: "85" },
      { label: "Blast radius", value: "3 m" },
      { label: "Trigger", value: "Pressure plate" },
      { label: "Dig time", value: "20 s" },
    ],
    recipe: {
      station: "Artificer bench",
      skill: "Artificer level 80",
      inputs: [
        { qty: 1, name: "Powder Horn", slug: "powder-horn" },
        { qty: 2, name: "Saltpeter", slug: "saltpeter" },
        { qty: 1, name: "Pitch" },
      ],
    },
    containers: [],
    landmarks: [],
    worthIt: {
      verdict: "Situational",
      why: "Lay it in a Brute's patrol lane or the fort approach and the fight is over before it starts; anywhere open, enemies walk around it.",
    },
    related: ["powder-horn", "saltpeter", "cuirass"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "round-shot",
    name: "Round Shot Pouch",
    category: "Ammunition",
    rarity: "Common",
    oneLiner: "Twelve honest balls for any smoothbore. You will run out; carry two.",
    stats: [
      { label: "Shots", value: "12" },
      { label: "Weight", value: "0.4 kg" },
      { label: "Fits", value: "All smoothbores" },
    ],
    recipe: null,
    containers: ["crates", "satchels", "troughs"],
    landmarks: [
      { map: "sarlat-farm", places: ["The orchard terraces"] },
      { map: "jacques-bridge", places: ["The tollhouse"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "A musket with a dry pouch is a spear. Two pouches cover a full extraction loop with a fight or two to spare.",
    },
    related: ["powder-horn", "charleville-musket", "buck-and-ball"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "buck-and-ball",
    name: "Buck & Ball",
    category: "Ammunition",
    rarity: "Uncommon",
    oneLiner: "One ball plus three pellets: a musket load that turns corridors into close work.",
    stats: [
      { label: "Load", value: "1 ball + 3 pellets" },
      { label: "Bonus damage", value: "≤ 6 m" },
      { label: "Weight", value: "0.5 kg" },
    ],
    recipe: null,
    containers: ["crates", "desks"],
    landmarks: [
      { map: "sarlat-farm", places: ["The Undercroft"] },
      { map: "sombre-forest", places: ["The Star Fort"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Pairs with the musket for Undercroft-style rooms; outdoors the pellets are wasted weight.",
    },
    related: ["round-shot", "blunderbuss"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "powder-horn",
    name: "Powder Horn",
    category: "Ammunition",
    rarity: "Common",
    oneLiner: "Twenty priming charges, and half the Gunsmith's shopping list besides.",
    stats: [
      { label: "Charges", value: "20" },
      { label: "Weight", value: "0.6 kg" },
      { label: "Also", value: "Gunsmith recipe reagent" },
    ],
    recipe: null,
    containers: ["satchels", "barrels", "carts"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds"] },
      { map: "jacques-bridge", places: ["The barge yard"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Guns are common, powder is not — every loadout wants at least one, and recipes for the Bélier and Fougasse consume them whole.",
    },
    related: ["round-shot", "saltpeter", "belier"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "field-bandage",
    name: "Field Bandage",
    category: "Medical",
    rarity: "Common",
    oneLiner: "Thirty-five health over four seconds and it stops light bleeding.",
    stats: [
      { label: "Healing", value: "35 HP over 4 s" },
      { label: "Stops", value: "Light bleed" },
      { label: "Weight", value: "0.1 kg" },
      { label: "Use time", value: "3 s" },
    ],
    recipe: null,
    containers: ["cupboards", "desks", "satchels"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds"] },
      { map: "jacques-bridge", places: ["The bridgehead batteries"] },
      { map: "sombre-forest", places: ["Fern hollow"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Five per expedition is the honest minimum; Waif hits and Brute scrapes both leave light bleed that this handles for almost no weight.",
    },
    related: ["comfrey-salve", "tourniquet"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "comfrey-salve",
    name: "Comfrey Salve",
    category: "Medical",
    rarity: "Uncommon",
    oneLiner: "Sixty health over eight seconds and the heavy-bleed answer.",
    stats: [
      { label: "Healing", value: "60 HP over 8 s" },
      { label: "Stops", value: "Heavy bleed" },
      { label: "Weight", value: "0.2 kg" },
      { label: "Use time", value: "4 s" },
    ],
    recipe: {
      station: "Camp kitchen",
      skill: "Chandler level 40",
      inputs: [
        { qty: 3, name: "Comfrey sprig" },
        { qty: 1, name: "Tallow" },
      ],
    },
    containers: ["cupboards"],
    landmarks: [
      { map: "sombre-forest", places: ["Fern hollow"] },
      { map: "sarlat-farm", places: ["The orchard terraces"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Waif wounds apply heavy bleed that bandages only slow; two salves carry a whole forest loop.",
    },
    related: ["field-bandage", "tourniquet"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "tourniquet",
    name: "Tourniquet",
    category: "Medical",
    rarity: "Uncommon",
    oneLiner: "Stops heavy bleeding instantly — and leaves you limping for ten seconds.",
    stats: [
      { label: "Stops", value: "Heavy bleed, instant" },
      { label: "Healing", value: "0" },
      { label: "Side effect", value: "10 s limp" },
      { label: "Weight", value: "0.15 kg" },
    ],
    recipe: null,
    containers: ["desks", "satchels"],
    landmarks: [
      { map: "jacques-bridge", places: ["The bridgehead batteries"] },
      { map: "sombre-forest", places: ["The Star Fort"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Nothing else stops heavy bleed instantly, which matters mid-fight; outside a fight the salve heals more for the same slot.",
    },
    related: ["comfrey-salve", "field-bandage"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "lockpick",
    name: "Lockpick",
    category: "Tool",
    rarity: "Common",
    oneLiner: "Opens Bronze locks quietly; roughly ten chests before it snaps.",
    stats: [
      { label: "Opens", value: "Bronze locks" },
      { label: "Silver locks", value: "Consumes 3 picks" },
      { label: "Durability", value: "≈ 10 uses" },
      { label: "Weight", value: "0.05 kg" },
    ],
    recipe: null,
    containers: ["desks", "satchels", "barrels"],
    landmarks: [
      { map: "sarlat-farm", places: ["The Undercroft"] },
      { map: "jacques-bridge", places: ["The tollhouse"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Most of The Undercroft's side rooms and the farm outbuildings are Bronze-locked; without picks those rooms are walls.",
    },
    related: ["storm-lantern", "armour-plate"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "storm-lantern",
    name: "Storm Lantern",
    category: "Tool",
    rarity: "Common",
    oneLiner: "Six metres of honest light — the only reliable way to check a forest treeline.",
    stats: [
      { label: "Light radius", value: "6 m" },
      { label: "Burn time", value: "45 min" },
      { label: "Weight", value: "0.9 kg" },
    ],
    recipe: null,
    containers: ["carts", "troughs"],
    landmarks: [
      { map: "sombre-forest", places: ["Fern hollow", "The charcoal camp"] },
      { map: "sarlat-farm", places: ["The Undercroft"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Near-required on Sombre Forest, where Waifs sit in the canopy and The Pit has no daylight; on the two open maps leave it home.",
    },
    related: ["spyglass", "lockpick"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "spyglass",
    name: "Spyglass",
    category: "Tool",
    rarity: "Uncommon",
    oneLiner: "Eight-power zoom that marks hostiles out to 120 metres.",
    stats: [
      { label: "Zoom", value: "8×" },
      { label: "Marking range", value: "120 m" },
      { label: "Weight", value: "0.4 kg" },
    ],
    recipe: null,
    containers: ["chests", "desks"],
    landmarks: [
      { map: "jacques-bridge", places: ["The bridgehead batteries"] },
      { map: "sarlat-farm", places: ["The orchard terraces"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Jacques Bridge's long sightlines pay the spyglass back every run: marked Waifs stop being ambushes.",
    },
    related: ["storm-lantern", "cavalry-sabre"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "entrenching-spade",
    name: "Entrenching Spade",
    category: "Tool",
    rarity: "Common",
    oneLiner: "Digs caches in fifteen seconds and swings badly if it must.",
    stats: [
      { label: "Dig time", value: "15 s" },
      { label: "Melee damage", value: "22" },
      { label: "Weight", value: "1.2 kg" },
    ],
    recipe: null,
    containers: ["carts", "barrels"],
    landmarks: [
      { map: "sombre-forest", places: ["Fern hollow"] },
      { map: "sarlat-farm", places: ["The mill pond"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Only worth a slot on loops you have planned around buried caches; as a weapon the mace beats it at half the weight.",
    },
    related: ["storm-lantern", "mace"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "cuirass",
    name: "Cuirass",
    category: "Armor & carry",
    rarity: "Rare",
    oneLiner: "Thirty-two armour plate on the torso; it costs sprint and six kilos for them.",
    stats: [
      { label: "Torso armour", value: "32" },
      { label: "Weight", value: "6.8 kg" },
      { label: "Sprint speed", value: "−8%" },
      { label: "Slot", value: "Body" },
    ],
    recipe: null,
    containers: ["chests", "racks"],
    landmarks: [
      { map: "sombre-forest", places: ["The Star Fort"] },
      { map: "jacques-bridge", places: ["The bridgehead batteries"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Wear it into Brute lanes and the fort; leave it home on loot loops, where 6.8 kg is a Provision Backpack you did not bring.",
    },
    related: ["buff-coat", "armour-plate"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "buff-coat",
    name: "Buff Coat",
    category: "Armor & carry",
    rarity: "Uncommon",
    oneLiner: "Eighteen armour at under three kilos — the everyday default.",
    stats: [
      { label: "Torso armour", value: "18" },
      { label: "Weight", value: "2.9 kg" },
      { label: "Sprint speed", value: "No penalty" },
      { label: "Slot", value: "Body" },
    ],
    recipe: null,
    containers: ["racks", "desks"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds"] },
      { map: "jacques-bridge", places: ["The tollhouse"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Eighteen armour stops the Dreg and Waif chip damage outright, and unlike the cuirass it never costs you the sprint that gets you to the dirigible.",
    },
    related: ["cuirass", "armour-plate"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "provision-backpack",
    name: "Provision Backpack",
    category: "Armor & carry",
    rarity: "Uncommon",
    oneLiner: "Twenty-four more carry and eight slots — loot runs live on it.",
    stats: [
      { label: "Carry capacity", value: "+24" },
      { label: "Slots", value: "8" },
      { label: "Weight", value: "1.8 kg" },
      { label: "Slot", value: "Back" },
    ],
    recipe: null,
    containers: ["carts", "cupboards"],
    landmarks: [
      { map: "sarlat-farm", places: ["The orchard terraces"] },
      { map: "jacques-bridge", places: ["The barge yard"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Sarlat's 1,782 containers are worthless if you leave the loot on the floor; this is the single best carry investment in the beta.",
    },
    related: ["cuirass", "iron-ingot"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "armour-plate",
    name: "Armour Plate",
    category: "Crafting material",
    rarity: "Rare",
    oneLiner: "Riveted onto a Cuirass it adds twelve armour; some players still call it kevlar.",
    stats: [
      { label: "Effect", value: "+12 armour when riveted" },
      { label: "Weight", value: "1.1 kg" },
      { label: "Requires", value: "Rivet kit" },
      { label: "Stack", value: "5" },
    ],
    recipe: null,
    containers: ["chests"],
    landmarks: [
      { map: "sombre-forest", places: ["The Star Fort"] },
      { map: "jacques-bridge", places: ["The bridgehead batteries"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Only meaningful once a Cuirass is on the body; a plate carried alone is 1.1 kg of optimism.",
    },
    related: ["cuirass", "lockpick"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "iron-ingot",
    name: "Iron Ingot",
    category: "Crafting material",
    rarity: "Common",
    oneLiner: "Two kilos of every Gunsmith recipe. You will never have enough.",
    stats: [
      { label: "Weight", value: "2.0 kg" },
      { label: "Smelted from", value: "3 Iron ore" },
      { label: "Stack", value: "10" },
    ],
    recipe: {
      station: "Furnace",
      skill: "No skill needed",
      inputs: [{ qty: 3, name: "Iron ore" }],
    },
    containers: ["crates", "troughs"],
    landmarks: [
      { map: "sarlat-farm", places: ["The mill pond"] },
      { map: "jacques-bridge", places: ["The barge yard"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "The musket wants two, the pistol one, the Bélier two — carry every ingot the map shows and the Gunsmith never stalls.",
    },
    related: ["charleville-musket", "saltpeter", "marksman-spine"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "saltpeter",
    name: "Saltpeter",
    category: "Crafting material",
    rarity: "Common",
    oneLiner: "The powder craft's binding reagent — powder is always short, so this always matters.",
    stats: [
      { label: "Weight", value: "0.8 kg" },
      { label: "Used for", value: "Powder & Fougasse craft" },
      { label: "Stack", value: "15" },
    ],
    recipe: null,
    containers: ["troughs", "barrels"],
    landmarks: [
      { map: "sarlat-farm", places: ["The orchard terraces"] },
      { map: "sombre-forest", places: ["The charcoal camp"] },
    ],
    worthIt: {
      verdict: "Bring it",
      why: "Every charge and every powder restock consumes it; troughs on the farm's field edges hold most of the map's supply.",
    },
    related: ["powder-horn", "fougasse", "iron-ingot"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "marksman-spine",
    name: "Marksman's Spine",
    category: "Crafting material",
    rarity: "Legendary",
    oneLiner: "Taken from a felled Brute — three of them feed the Bélier's recipe.",
    stats: [
      { label: "Weight", value: "0.5 kg" },
      { label: "Source", value: "Felled Brutes; Gold chests" },
      { label: "Used for", value: "Bélier recipe (×3)" },
      { label: "Stack", value: "3" },
    ],
    recipe: null,
    containers: ["chests"],
    landmarks: [
      { map: "sarlat-farm", places: ["The manor grounds"] },
      { map: "sombre-forest", places: ["The Star Fort"] },
    ],
    worthIt: {
      verdict: "Situational",
      why: "Only the Bélier consumes them, and it wants three; two in the bag is a promise you cannot yet craft.",
    },
    related: ["belier", "iron-ingot"],
    status: "unconfirmed",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
];

export function itemBySlug(slug: string): Item | undefined {
  return ITEMS.find((item) => item.slug === slug);
}

export const ITEM_CATEGORIES: ItemCategory[] = [
  "Ranged weapon",
  "Melee weapon",
  "Trap & explosive",
  "Ammunition",
  "Medical",
  "Tool",
  "Armor & carry",
  "Crafting material",
];
