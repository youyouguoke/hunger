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
  /** Own meta description; default derives from the one-liner. */
  metaDescription?: string;
  /** A second spelling players also search for; carried once in the page title, H1 and meta description. */
  alsoSpelled?: string;
  /** Own sections in their own order; replaces the shared stats/recipe/where layout. */
  sections?: PageSection[];
  /** One contextual sentence for the shared layout, ending in a link to the items overview. */
  overviewNote?: string;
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
    overviewNote: "See all guns and melee options in our [hunger weapons](/items/) overview.",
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
        id: "when-to-switch",
        title: "The verdict first: when to switch to this gun",
        body:
          "Our verdict is **Bring it**. Switch once you are landing shots past fifteen metres: the manor grounds on Sarlat Farm, the bridgehead batteries on Jacques Bridge and the Star Fort approach on Sombre Forest are where the pistol runs out of reach and the musket does not. Stay with the [flintlock pistol](/items/flintlock-pistol/) inside door-width fights, where its 6.5-second reload beats the musket's 8.2. The bayonet, at 24 melee damage, is what covers the 8.2-second reload when something closes the distance.\\n\\nThe short version of the Charleville Musket stats: 34 damage, 60 m effective range, an 8.2-second reload and a bayonet, against the pistol's 22 damage and 15 m. Every number below is from the site's own compendium, so you can [compare this gun with every other hunger game weapon](/items/) before you commit to it.",
      },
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
        id: "range",
        title: "Effective range and how to play it",
        body:
          "The listed effective range is 60 metres, four times the flintlock pistol's 15 m. Between 15 and 60 m the musket is the only one of the two that still hits for its full 34 damage, so that band is where you fight: hold the far end of a field, a bridge or a fort approach, fire, then step behind cover for the 8.2-second reload instead of reloading in the open. Past 60 m the site's data lists no damage figure, so do not count on the ball.\\n\\nClose in, the same weapon changes job. At 8 shots a minute it cannot out-fire a pistol, and the bayonet's 24 melee damage is what keeps you alive until the next ball is seated. Load [Buck & Ball](/items/buck-and-ball/) before a corridor fight and keep the pistol for the rooms the musket cannot swing in.",
      },
      {
        id: "ammo",
        title: "Ammo consumption and attachments",
        body:
          "The musket is a smoothbore, so it fires what any smoothbore fires: a [Round Shot Pouch](/items/round-shot/) of twelve balls, or [Buck & Ball](/items/buck-and-ball/) when the fight will be close. One musket and one pistol share the same pouch, which is the quiet argument for carrying both.\\n\\nWhat it burns: one ball per shot, so a pouch of twelve is twelve shots. At the listed 8 shots a minute, a full pouch spent without pause lasts about a minute and a half, which is arithmetic from those two listed figures rather than a number the game publishes. Whether each shot also spends one of a [Powder Horn](/items/powder-horn/)'s twenty priming charges is not recorded in the site's data, and no consumption figure is invented here; [Saltpeter](/items/saltpeter/) is a crafting reagent, not musket ammunition. Carry a second pouch for a long loop.\\n\\nNo attachment or mod system for this weapon appears in the site's data; any scope, barrel or stock upgrade you have read about is unconfirmed here.\n\nCrafting takes two [Iron Ingots](/items/iron-ingot/), one walnut stock and one linen roll at a Gunsmith bench, Gunsmith level 120. Where the world hands it to you instead, from the November survey:",
        extra: "where",
      },
      {
        id: "faq",
        title: "Charleville Musket FAQ",
        body: "Short answers on the switch, the range and the ammunition.",
        items: [
          { title: "Is the Charleville Musket better than the flintlock pistol?", body: "At range, yes: 34 damage and 60 m against 22 and 15 m. In a doorway the pistol's 6.5-second reload beats the musket's 8.2, which is why the page's verdict is to carry both rather than replace one." },
          { title: "What ammunition does it use?", body: "Round Shot, twelve balls to a pouch, or a Buck & Ball load for close fights. The same pouch feeds the flintlock pistol." },
          { title: "What skill do I need to craft it?", body: "A Gunsmith bench at Gunsmith level 120, from two Iron Ingots, a walnut stock and a linen roll. It is also found in chests and racks, never desks." },
          { title: "Where do I find it in the world?", body: "The manor grounds on Sarlat Farm, the bridgehead batteries on Jacques Bridge and the Star Fort on Sombre Forest, from the site's November survey." },
        ],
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
    overviewNote: "It sits beside every other gun and blade in our [hunger weapons](/items/) overview.",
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
    sections: [
      {
        id: "what-it-is",
        title: "What it is and what it does",
        body: "The Bélier (most searches spell it belier, without the accent) is a Legendary ranged weapon: a powder-fed repeater with a machine-gun's cadence, and the rarest gun our beta survey met. Its role is volume. Each ball does little, but sixty leave the magazine at a rate no other firearm on the [hunger weapons list](/items/) approaches, so it clears crowds rather than duelling single tough targets.",
      },
      {
        id: "stats",
        title: "Stats with survey date",
        body: "Recorded in our November survey of the open-beta build (November 27–29, 2026) and last checked December 1, 2026. These are endgame figures seen once: they are marked unconfirmed until a second session re-verifies them, and the [methodology](/methodology/) explains what that status means. Where the game gives no number — sustained fire, spread, armour penetration — this page gives none either.",
        extra: "stats",
      },
      {
        id: "how-to-use-it",
        title: "How to use it, and which weapons or loadouts it fits",
        body: "Eleven damage a ball means it lives on volume: superb into a Waif wave, poor against a Brute's armour, where the slow 9.27-second reload is exposed. Fire in bursts, keep the fight at the range where the 600 m/s projectile lands, and do not open on an armoured target you cannot finish from the magazine.\n\nIt is built from [Marksman's Spine](/items/marksman-spine/) and [Iron Ingot](/items/iron-ingot/): craft it only when three Spines are already in the bag. The same components serve the musket loadouts in our [loadouts guide](/loadouts/). Which pouch feeds it was not recorded in our survey; the ammunition rows on the items list are where that will appear once re-verified.",
      },
      {
        id: "where-to-get-it",
        title: "Where to get it",
        body: "It is crafted, not bought: a Gunsmith bench at Gunsmith level 365 — the top crafting tier on this site, where the game's two other level-365 crafts also sit. The [professions guide](/professions/) explains how the crafting lines grow through use.\n\nBefore that bench is open, the site's survey (November 27–29, 2026) found it in chests and racks: on the manor grounds of the Sarlat farm map and at the Star Fort in the Sombre Forest. The full list is on the [items overview](/items/).",
        extra: "recipe",
      },
      {
        id: "faq",
        title: "FAQ",
        body: "Short answers on the Bélier, kept to what the beta build and the site's own survey recorded.",
        items: [
          { title: "Is the Bélier confirmed?", body: "Its figures come from one pass over the beta build and carry an unconfirmed status until re-verified. They are the game's own values, not estimates." },
          { title: "Is it the best gun in HUNGER?", body: "Against crowds, nothing on the items list matches its fire rate. Against armour it is the wrong tool." },
          { title: "What do I need to craft it?", body: "A Gunsmith bench, Gunsmith level 365, three Marksman's Spines and two Iron Ingots." },
        ],
      },
    ],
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
    title: "Cavalry Sabre: hunger weapon stats, reach and when to bring it",
    sections: [
      {
        id: "where-the-sabre-sits",
        title: "Where the sabre sits among the weapon families",
        body:
          "The Cavalry Sabre is an Uncommon melee weapon: one of the five families on the [hunger weapons list](/items/), where the stat worth comparing is swing time, not reload. It is the fastest-reaching blade in the compendium and the natural step up from the Common [mace](/items/mace/) once Gunsmith level 90 is open.",
      },
      {
        id: "damage-swing-reach",
        title: "Damage, swing speed and reach",
        extra: "stats",
        body:
          "Its cavalry sabre stats from the open-beta build: 38 damage per swing, 55 on a charged attack, a 1.1 s swing and 1.8 m reach. The charged attack is what lets it interrupt a Dreg's lunge from outside the distance the lunge covers, and 1.8 m is the longest reach of any melee weapon on this site.",
      },
      {
        id: "where-to-find",
        title: "Where to find it, by region",
        extra: "where",
        body:
          "The sabre can appear in racks and desks. In the survey that makes 246 of Sarlat Farm's 1,782 containers (13.8%), 216 of Jacques Bridge's 1,431 (15.1%) and 152 of Sombre Forest's 1,214 (12.5%) eligible — a count of where loot volume lives, never a drop chance. It was met at the orchard terraces, the tollhouse and the charcoal camp. It is also crafted at a Gunsmith bench from one [iron ingot](/items/iron-ingot/) and a leather wrap.",
      },
      {
        id: "vs-other-melee",
        title: "Cavalry sabre vs the mace and the boarding axe",
        body:
          "Against the [mace](/items/mace/) the sabre gives up the 40 stagger but gains 8 damage, a 0.2 s faster swing and 0.6 m more reach. Against the [boarding axe](/items/boarding-axe/) it gives up 4 damage and the door damage, and gains 0.3 s per swing, 0.3 m of reach and the charged attack. Neither of the other two lists a charged attack.",
        table: {
          columns: ["Stat", "Cavalry Sabre", "Boarding Axe", "Mace"],
          rows: [
            { cells: ["Damage", "38", "42", "30"] },
            { cells: ["Charged attack", "55", "none listed", "none listed"] },
            { cells: ["Stagger", "none listed", "none listed", "40"] },
            { cells: ["Swing time", "1.1 s", "1.4 s", "1.3 s"] },
            { cells: ["Reach", "1.8 m", "1.5 m", "1.2 m"] },
            { cells: ["Door damage", "none listed", "Splinters in 3 hits", "none listed"] },
            { cells: ["Rarity", "Uncommon", "Rare", "Common"] },
          ],
        },
      },
      {
        id: "when-to-bring",
        title: "Bring-it verdict and when",
        body:
          "Our verdict is **Bring it**. Its reach lets you hit Dregs outside their lunge range, which saves the powder horn for what actually shoots back. Take it on any loop that expects close fights in the open — Sarlat Farm's courtyards, the bridge ramps — and leave it for the axe only when boarded doors are the route. The [hunger builds](/loadouts/) that carry it pair it with a flintlock pistol; the [hunger talents](/talents/) pages name the nodes that feed a melee line.",
      },
      {
        id: "faq",
        title: "FAQ",
        body: "Short answers on the sabre, kept to what the beta build and the site's own survey recorded.",
        items: [
          { title: "Is the cavalry sabre the best melee weapon in HUNGER?", body: "It is the best all-round one: fastest swing and longest reach. The boarding axe hits harder and opens doors; the mace staggers." },
          { title: "What do I need to craft it?", body: "A Gunsmith bench, Gunsmith level 90, one Iron Ingot and one Leather Wrap." },
          { title: "Does it need powder?", body: "No. It is the melee answer that lets a run save every charge for the guns." },
        ],
      },
    ],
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
    sections: [
      {
        id: "what-mace",
        title: "What the mace is and when to swing it",
        body:
          "The mace is a Common melee weapon: 30 damage, 40 stagger, a 1.3-second swing and 1.2 m of reach, all held in the same compendium rows as every other weapon on the [hunger weapons overview](/items/), so the numbers compare line for line. It is not crafted — no bench touches it — and it burns no powder, which is why it is the first melee worth keeping. Its one job is to stop a lunge: the 40 stagger interrupts a Dreg mid-attack, and against anything slower it simply out-tempo them until they fall.",
        extra: "stats",
      },
      {
        id: "how-to-get-mace",
        title: "How to get a mace: containers and named places",
        body:
          "Because there is no recipe, the shortest answer to how to get a mace is the world's racks and carts. The site's open-beta survey ties it to three named places, listed below as the records support them; the container table underneath counts how many racks and carts stand in each region, which is loot volume, never a drop chance. The [hunger maps guide](/maps/) shows where those container kinds concentrate per region.",
        extra: "where",
        items: [
          { title: "Sarlat Farm, the mill pond: racks and carts — verified", body: "The mill pond is the farm's named place for the mace; the racks by the outbuildings are the fastest first-game pick-up." },
          { title: "Jacques Bridge, the barge yard: racks and carts — verified", body: "The barge yard is the second named place in the landmark records." },
          { title: "Sombre Forest, Fern hollow: racks and carts — verified", body: "Fern hollow is the forest's named place; treat it as the third stop on a mace loop, not the first." },
        ],
      },
      {
        id: "worth-carrying",
        title: "Is the mace worth carrying?",
        body:
          "**Bring it.** No recipe to buy, no powder to spend, and enough stagger to interrupt a Dreg lunge — the default melee until a cavalry sabre turns up. The [beginner's guide](/beginners-guide/) puts it in the minute-one kit for exactly that reason, and the [first-raid section of the items overview](/items/#first-raid-weapons) pairs it with the flintlock pistol. When a sabre or boarding axe replaces it, the mace still banks well as a trade item at the Chateau.",
      },
    ],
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
    title: "Boarding Axe: hunger weapon stats and when to bring it",
    sections: [
      {
        id: "how-to-get-boarding-axe",
        title: "How to get the boarding axe",
        extra: "where",
        body:
          "The Boarding Axe is not crafted: it has no recipe in the compendium, so it is found in the world, traded at the Chateau, or taken from a kill. It is a Rare drop, so it turns up less often than the Common mace every player finds first. The container counts and the named places below are from our open-beta survey; the [hunger maps](/maps/) page shows where those containers cluster in each region.\n\nThe shortest answer to how to get the boarding axe: head for the racks and chests on Jacques Bridge or Sombre Forest, which is where the survey met it.",
      },
      {
        id: "damage-and-swing",
        title: "Damage and swing time",
        extra: "stats",
        body:
          "These are the Boarding Axe's hunger weapon stats exactly as the compendium holds them, measured in the open-beta build. Its 42 damage is the highest of any melee weapon on this site, and its 1.4-second swing is the slowest. Its 1.5 m reach sits between the mace and the sabre. The row that makes it different is door damage: three hits splinter a boarded door, which no other melee weapon here does.\n\nEvery figure is checked against the same table as the other [hunger game weapons](/items/), so a corrected number moves on both pages at once.",
      },
      {
        id: "vs-other-melee",
        title: "Boarding axe vs the cavalry sabre and the other melee",
        body:
          "Against the [Cavalry Sabre](/items/cavalry-sabre/) the trade is simple: the axe hits harder per swing and opens doors, the sabre swings faster, reaches further and adds a charged attack. The sabre is also Uncommon where the axe is Rare, so it is easier to replace. Against the [Mace](/items/mace/) the axe gives up the stagger that stops a Dreg's lunge.\n\nFor the rest of the hunger game weapons list, including the guns, the [full hunger weapon stats table](/items/#explorer) compares every verified weapon in one view.",
        table: {
          columns: ["Stat", "Boarding Axe", "Cavalry Sabre", "Mace"],
          rows: [
            { cells: ["Damage", "42", "38", "30"] },
            { cells: ["Charged attack", "none listed", "55", "none listed"] },
            { cells: ["Stagger", "none listed", "none listed", "40"] },
            { cells: ["Swing time", "1.4 s", "1.1 s", "1.3 s"] },
            { cells: ["Reach", "1.5 m", "1.8 m", "1.2 m"] },
            { cells: ["Door damage", "Splinters in 3 hits", "none listed", "none listed"] },
            { cells: ["Rarity", "Rare", "Uncommon", "Common"] },
            { cells: ["Recipe", "none listed", "Gunsmith bench, Gunsmith level 90", "none listed"] },
          ],
        },
      },
      {
        id: "when-to-bring-boarding-axe",
        title: "When the boarding axe is worth bringing",
        body:
          "Our verdict is **Situational**. On maps where a locked or boarded door is the only shortcut — Jacques Folly, the fort's inner ring — it earns its two slots; otherwise the sabre out-swings it. The 1.4-second swing means you lose a straight duel with the sabre, so bring it as a tool that fights, not as your main answer to a Dreg.\n\nPair it with a [Lockpick](/items/lockpick/) for the bronze locks it cannot break, and read the [hunger game beginners guide](/beginners-guide/) for the first-expedition kit it fits into. The full list with every verdict is the [hunger weapons list](/items/).",
      },
      {
        id: "boarding-axe-questions",
        title: "Questions readers ask",
        body: "Short answers on the boarding axe's stats, where it drops and when it is worth a slot.",
        items: [
          { title: "Is the boarding axe good in HUNGER?", body: "In the right place, yes: it has the most melee damage in the compendium and it is the only melee weapon that breaks down boarded doors. Elsewhere its slow swing makes the sabre the better fight." },
          { title: "How do you craft the boarding axe?", body: "You do not, as far as the open-beta build showed us: no recipe for it is listed, and it is found in the world, traded at the Chateau, or taken from a kill." },
          { title: "Where does the boarding axe drop?", body: "In racks and chests, with the survey meeting it around Jacques Bridge's barge yard and the Star Fort on Sombre Forest. The per-region counts are in the table at the top of this page." },
        ],
      },
    ],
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
        title: "The answer first: what fougasse is and what it's for",
        body:
          "The hunger fougasse is a buried charge of black powder, laid by an Artificer and set off by whoever steps on its pressure plate. In HUNGER it is a Rare trap and explosive: you dig it in over twenty seconds, and it deals 85 damage in a three-metre blast. It is for ending a fight before it starts: you lay it in a lane a Brute or a patrol has to walk, then let them come. It is the only entry in the item compendium that is both crafted and never looted, which tells you how the game wants you to use it: planned, before the fight, in a place you already know the enemy will walk.\n\nOur verdict is **Situational**. It is not a thrown bomb and it does no work in open ground; where the enemy's path is predictable, nothing else in the [hunger game weapons list](/items/) does 85 damage for so little attention.",
      },
      { id: "crafting", title: "Materials and where to craft it", body: "It is made at a bench, not found in a crate. The recipe from the compendium:", extra: "recipe" },
      {
        id: "when",
        title: "When it is worth using",
        body:
          "Bring it when a Brute walks a lane you can predict: a fort approach, an alley, a doorway the patrol cannot go around. In open ground enemies walk around a buried plate, and the charge has spent a slot for nothing. Our verdict is **Situational**. The materials are the same powder and saltpeter your firearms depend on, so on a short loot loop the charge competes with your own ammunition.",
      },
      {
        id: "vs-round-shot",
        title: "How to choose between it and the other explosives",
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
      {
        id: "damage",
        title: "Damage range and fuse",
        body:
          "Its four listed stats, as the site measured them in the open beta. The fuse is not among them: the site has no confirmed fuse time for the fougasse, and none is invented here. The trigger the game shows is the pressure plate, so treat the blast as instant on contact and stand clear of your own plate.",
        extra: "stats",
      },
      {
        id: "faq",
        title: "Fougasse FAQ",
        body: "Short answers on what the hunger fougasse is, how it is made and when it pays for itself.",
        items: [
          { title: "What is a fougasse in HUNGER?", body: "A Rare trap and explosive: a buried powder charge with a pressure plate, dug in over 20 seconds, dealing 85 damage in a 3 m blast." },
          { title: "How do I craft the fougasse?", body: "At an Artificer bench with Artificer level 80, from one Powder Horn, two Saltpeter and one Pitch. The site's data does not record where the benches stand on each map." },
          { title: "Can I loot a fougasse?", body: "No. It is the only item in the compendium that is crafted and never found in a container." },
          { title: "How long is the fuse?", body: "Unconfirmed: the site has no fuse time for the fougasse. The trigger listed is the pressure plate, so stand clear of your own plate." },
          { title: "Is it worth bringing?", body: "Situational. Worth it in a lane a Brute or patrol must walk, such as a fort approach or doorway; in open ground enemies walk around it." },
        ],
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
    related: ["powder-horn", "saltpeter", "cuirass", "armour-plate"],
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
    sections: [
      {
        id: "what-it-is",
        title: "What it is and what it does",
        body: "Buck and ball is an Uncommon ammunition load for HUNGER's smoothbore muskets: one full-size ball with three pellets behind it, fired as a single cartridge. The ball flies the way any musket ball does; the pellets spread out after it, so a target inside six metres takes the whole load and a distant one takes the ball alone. Its role is to make the musket a close-quarters gun without carrying a second weapon — built for Undercroft-style, door-width rooms rather than the open orchard.",
      },
      {
        id: "pairs-with",
        title: "Which weapons and items it pairs with",
        body: "It is a load for the [Charleville musket](/items/charleville-musket/), the game's smoothbore long gun, whose pouch also feeds the [flintlock pistol](/items/flintlock-pistol/). Read it next to the [Round Shot Pouch](/items/round-shot/): twelve plain balls, Common, and the better pick when fights start at range. If you want pellets and nothing else, the [Blunderbuss](/items/blunderbuss/) is the gun built around them. The musket builds in our [loadouts guide](/loadouts/) are where this cartridge belongs.",
      },
      {
        id: "stats",
        title: "Stats with survey date",
        body: "Recorded in our November survey of the open-beta build (November 27–29, 2026) and last checked December 1, 2026. The game publishes no figure for the damage of each pellet or the size of the close-range bonus, and our survey did not measure one; we do not guess numbers, and the [methodology](/methodology/) says how each row is checked.",
        extra: "stats",
      },
      {
        id: "where-to-get-it",
        title: "Where to get it and how much to carry",
        body: "It is not crafted: it is found in the world, traded at the Chateau's player marketplace, or taken from a kill. It turns up in crates and desks, and our survey met it in the Undercroft on the Sarlat farm map and at the Star Fort in the Sombre Forest. How much to carry: the site has no measured shots-per-pouch figure for this load, so we give no count — see the [methodology](/methodology/). At 0.5 kg a pouch, take enough for the close fights you have planned and no more.",
        extra: "where",
      },
      {
        id: "when-to-switch",
        title: "When to bring it and when to swap",
        body: "**Situational.** Bring it when your route runs through tight rooms such as the Undercroft, where the musket and the pellets work together. Swap to Round Shot for the bridge deck, the orchard terraces or any open approach: there the pellets are wasted weight and the plain ball does the whole job. The full [hunger weapons list](/items/) shows which firearms take which load.",
      },
      {
        id: "faq",
        title: "FAQ",
        body: "Short answers on buck and ball, kept to what the beta build and the site's own survey recorded.",
        items: [
          { title: "Is Buck & Ball better than Round Shot?", body: "Only close in. Inside six metres the pellets add to the ball; at range you are shooting one ball either way, and Round Shot gives you twelve of them." },
          { title: "Can I craft it?", body: "No. It is looted from crates and desks, bought at the Chateau marketplace, or taken from another player." },
          { title: "Which guns fire it?", body: "The smoothbore muskets — on this site, the Charleville musket entry is the one to read." },
        ],
      },
    ],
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
    title: "Powder Horn in HUNGER — charges, recipe & where to find",
    metaDescription:
      "Twenty priming charges in one 0.6 kg slot — stats, recipe, where to find them and a worth-carrying verdict, checked December 2026.",
    sections: [
      {
        id: "what",
        title: "What a powder horn does, and whether it is worth carrying",
        body:
          "The powder horn is the Common ammunition item that holds twenty priming charges in a 0.6 kg slot. Guns are common in HUNGER and powder is not: without a horn, a pistol or musket is a club once the charges run dry. Our verdict is **Bring it** — every loadout wants at least one.",
        extra: "stats",
      },
      {
        id: "recipe",
        title: "Recipe: what the powder horn is spent on",
        body:
          "You do not craft the horn itself: the compendium lists no recipe for it, so it is found in the world, traded at the Chateau, or taken from a kill. What makes it half the Gunsmith's shopping list is what it feeds — the Bélier and Fougasse recipes consume powder horns whole, so bring a spare if you plan to craft either.",
      },
      {
        id: "where-to-find",
        title: "Where to find powder horns",
        body:
          "Powder horns turn up in satchels, barrels and carts — the containers that travel with gunpowder. The compendium puts them at the manor grounds on Sarlat Farm, the barge yard on Jacques Bridge and the charcoal camp in the Sombre Forest. The region-by-region table below shows where a horn is most likely to be waiting.",
        extra: "where",
      },
      {
        id: "worth-carrying",
        title: "Worth carrying?",
        body:
          "**Bring it.** Guns are common, powder is not — every loadout wants at least one, and recipes for the Bélier and Fougasse consume them whole.",
      },
    ],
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
    overviewNote:
      "It is the light-bleed half of your kit: pair it with the heavier [Comfrey Salve](/items/comfrey-salve/) for Waif wounds, and the two together weigh less than a single lockpick set.",
    related: ["comfrey-salve", "tourniquet", "armour-plate"],
    status: "working",
    observedAt: "2026-12-01",
    sourceUrl: steam,
  },
  {
    slug: "comfrey-salve",
    name: "Comfrey Salve",
    category: "Medical",
    rarity: "Uncommon",
    oneLiner:
      "Comfrey Salve heals 60 over eight seconds and stops heavy bleed for 0.2 kg — it is the healing item worth bringing: two carry a whole forest loop.",
    title: "Comfrey Salve in HUNGER: healing, recipe and where to find comfrey",
    sections: [
      {
        id: "what",
        title: "What comfrey salve does, and whether it is worth carrying",
        body:
          "The comfrey salve is the Uncommon entry among healing items in HUNGER and the answer to heavy bleeding. If you came to learn how to heal in HUNGER past a light scrape: this is it. It restores 60 health over eight seconds, stops heavy bleed, and weighs 0.2 kg. Our verdict is **Bring it** — Waif wounds apply heavy bleed that bandages only slow.",
        extra: "stats",
      },
      { id: "recipe", title: "Recipe and where the materials come from", body: "It is crafted, not bought. The recipe from the compendium:", extra: "recipe" },
      {
        id: "where-to-pick-comfrey",
        title: "Where to pick comfrey",
        body:
          "Comfrey grows in patches you gather in the world; the Survival talent Herb Walker (tier 2, level 16) makes each patch yield one more. The compendium does not map the patch locations, so a list of exact spots is **unconfirmed**. What it does record is where the finished salve is looted: cupboards at Fern hollow in the Sombre Forest and on the orchard terraces of Sarlat Farm, and the beginner's gathering route puts comfrey in the farm's cupboards and troughs. The source of the Tallow in the recipe is **unconfirmed** in the site's data.",
      },
      {
        id: "vs-bandage",
        title: "Healing compared: salve, bandage and field bandage",
        body:
          "A salve is not a bigger bandage; it treats a different wound. The [Field Bandage](/items/field-bandage/) is the site's plain bandage and its field bandage in one item: cheaper, faster, and it only stops light bleed. Next to them the Tourniquet stops heavy bleed instantly but leaves you limping.",
        table: {
          columns: ["", "Comfrey Salve", "Field Bandage", "Tourniquet"],
          rows: [
            { cells: ["Rarity", "Uncommon", "Common", "unconfirmed"] },
            { cells: ["Healing", "60 HP over 8 s", "35 HP over 4 s", "none"] },
            { cells: ["Stops", "Heavy bleed", "Light bleed", "Heavy bleed, instantly"] },
            { cells: ["Use time", "4 s", "3 s", "unconfirmed"] },
            { cells: ["Weight", "0.2 kg", "0.1 kg", "unconfirmed"] },
            { cells: ["How you get it", "Camp kitchen, Chandler level 40", "Looted: cupboards, desks, satchels", "see its page"] },
          ],
        },
      },
      {
        id: "how-many",
        title: "How many to bring",
        body:
          "Two salves carry a whole forest loop, and at 0.2 kg that costs less than one Powder Horn. Pair them with five Field Bandages for the light bleeds so the salves stay free for Waif wounds. With Field Chemist (Survival, tier 3, level 16) every craft yields one extra salve, so one craft then covers a loop on its own. Keep the weight budget honest in the same trip: metal tools and gun parts all need [iron ingots](/items/iron-ingot/) at 2.0 kg each, so every ingot you grab crowds out another 0.2 kg salve.",
      },
      {
        id: "faq",
        title: "Comfrey salve FAQ",
        body: "Short answers on where saltpeter drops, the saltpeter use and its price.",
        items: [
          { title: "Does comfrey salve stop heavy bleeding?", body: "Yes. That is its defining effect, and the reason a Field Bandage cannot replace it." },
          { title: "How much does comfrey salve heal?", body: "60 health over eight seconds, from a four-second use." },
          { title: "What skill do I need to craft it?", body: "The Camp kitchen at Chandler level 40, from three Comfrey sprigs and one Tallow." },
          { title: "Where do I find comfrey?", body: "In gathered patches in the world; exact patch locations are unconfirmed. Finished salves turn up in cupboards at Fern hollow and the orchard terraces." },
        ],
      },
      {
        id: "related",
        title: "Related: the item list and the beginner's guide",
        body:
          "For every other healing item and its stats, see the full [HUNGER item table](/items/). If this is your first raid, the [beginner's guide](/beginners-guide/) walks the gathering route that fills a Camp kitchen.",
      },
    ],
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
    title: "The HUNGER Spyglass: what it does, where to find it and when to pack it",
    sections: [
      {
        id: "where-to-find",
        title: "Where the spyglass comes from",
        body:
          "There is no hunger spyglass recipe: the compendium lists no bench and no Gunsmith level for it, so it is a thing you pick up, not one you make. Two container kinds can hold it, chests and desks. Desks are the ones worth knowing: the farm outbuildings and tollhouses are full of them, so a route that already opens desks adds no detour to check for a spyglass.\\n\\nThe November survey placed it at the bridgehead batteries on Jacques Bridge and on the orchard terraces on Sarlat Farm. Those are counts of containers that can hold the item, not a drop chance; the game publishes no rates. The survey's rows:",
        extra: "where",
      },
      {
        id: "what-it-does",
        title: "What the spyglass actually does for you",
        body:
          "If you have been asking what the spyglass does in HUNGER, the short answer is this: it zooms eight times and marks any hostile you hold in view out to 120 metres. A marked Waif, Dreg or Brute is one you see coming, from far beyond the six metres a [Storm Lantern](/items/storm-lantern/)'s light reaches. It does no damage, spends no powder and lists no use time, so raising it only spends the seconds you choose to spend looking.\\n\\nWhy that matters: the spyglass hunger question is usually about ambushes. A Waif you spot at 120 m is a fight you pick; the same Waif at ten metres is a fight that picks you. The site's verdict is **Bring it**. The compendium's own rows:",
        extra: "stats",
      },
      {
        id: "when-to-use",
        title: "When it is worth taking out",
        body:
          "Take it out before you cross anything long. A bridge, a field, a fort approach or a treeline you intend to walk through is where the 120-metre marking range pays: stop at the edge, scan, mark, then move. Once you are inside a building the walls are closer than anything you could mark, so put it away.\\n\\nIt weighs 0.4 kg, less than a [Powder Horn](/items/powder-horn/)'s 0.6, and it is a tool, so it does not displace a weapon. That is why our verdict is Bring it rather than Situational: on the long maps it costs almost nothing and saves a fight. If your run is a short loot loop between two farm outbuildings, leave it in the chest.",
      },
      {
        id: "differences",
        title: "How the spyglass differs from similar items",
        body:
          "Two other items get confused with the spyglass, and neither does its job. The [Storm Lantern](/items/storm-lantern/) is the night-time answer: it lights six metres around you so nothing waits in a dark room. It cannot reach down a bridge. The spyglass is the daylight answer, for distance rather than darkness, and the two together cover the two ways a Waif gets the jump on you.\\n\\nThe other mix-up is with a scoped gun. No firearm in the compendium lists a scope or an attachment slot, and the [Charleville Musket](/items/charleville-musket/)'s 60-metre effective range is half the spyglass's marking range, so a musket is no substitute. The spyglass tells you where the target is; the gun still has to get close enough.",
        table: {
          columns: ["", "Spyglass", "Storm Lantern"],
          rows: [
            { cells: ["Job", "Mark hostiles at distance", "Light the ground around you"] },
            { cells: ["Reach", "120 m marking range", "6 m light radius"] },
            { cells: ["Zoom", "8×", "none listed"] },
            { cells: ["Rarity", "Uncommon", "Common"] },
            { cells: ["How you get it", "Looted: chests, desks", "see its page"] },
          ],
        },
      },
      {
        id: "questions",
        title: "Questions readers ask",
        body: "",
        items: [
          {
            title: "What does the spyglass do in HUNGER?",
            body: "It zooms eight times and marks hostiles you keep in view out to 120 metres, so you see a patrol before it sees you. It deals no damage and spends nothing.",
          },
          {
            title: "Is there a spyglass recipe?",
            body: "No. The compendium lists no crafting station or skill level for it; it is world loot only, found in chests and desks.",
          },
          {
            title: "Where is the best place to look for one?",
            body: "The bridgehead batteries on Jacques Bridge and the orchard terraces on Sarlat Farm, in the chests and desks there. Our verdict is Bring it on both of those maps.",
          },
          {
            title: "Should a beginner bring one?",
            body: "On Jacques Bridge, yes: the long sightlines are where it earns its slot. If you are still learning the first ten minutes, the [HUNGER beginner's guide](/beginners-guide/) covers what to carry before a spyglass makes the list.",
          },
          {
            title: "Is it better than the storm lantern?",
            body: "They do different jobs. The lantern lights six metres in the dark; the spyglass marks at 120 metres in daylight. Carry both when the slot allows, and see every other tool in the [HUNGER item list](/items/).",
          },
        ],
      },
    ],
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
    title: "Entrenching Spade: where it drops and when it is worth a slot",
    sections: [
      {
        id: "what-this-item-is",
        title: "What this item is",
        body: "The entrenching spade (players also call it the hunger entrenching spade) is a common Tool. It digs up buried caches in 15 seconds, weighs 1.2 kg, needs no recipe and swings for 22 damage if you have nothing else.",
      },
      {
        id: "where-it-drops",
        title: "Where it drops, by region",
        body: "The spade is found in carts and barrels. The table below counts those containers per region from the maps data; it has also been seen by the Fern hollow on Sombre Forest and the mill pond on Sarlat Farm. This site has no per-region drop rate for the spade itself.",
      },
      {
        id: "damage-and-feel",
        title: "Damage and feel",
        body: "Melee damage is 22 with no stagger value listed. That is enough for a Dregs you surprise, not for a fight you choose.",
      },
      {
        id: "compared-melee",
        title: "Compared with other melee weapons",
        body: "The [mace](/items/mace/) does 30 damage with 40 stagger, a 1.3 s swing and 1.2 m reach, at half the spade's weight. The [cavalry sabre](/items/cavalry-sabre/) does 38 (55 charged) in 1.1 s with 1.8 m reach. The [boarding axe](/items/boarding-axe/) is the third to compare. Every weapon's numbers sit in the [items table](/items/#explorer).",
      },
      {
        id: "loadouts",
        title: "Which loadouts bring it and which don't",
        body: "The melee brawler and black powder builds on the [loadouts page](/loadouts/) leave it out: they spend the slot on a weapon and powder. The looting/survival build is the one that brings it, on loops planned around buried caches.",
      },
      {
        id: "common-mistakes",
        title: "Common mistakes",
        body: "Taking it as a weapon (the mace is better and lighter), carrying it on a loop with no cache planned, and digging in the open instead of clearing the Dregs nearby first.",
      },
      {
        id: "sources",
        title: "Sources and verification date",
        body: "Figures are the compendium's own, from the open-beta build; last checked December 1, 2026.",
      },
      {
        id: "back-to-items",
        title: "Back to the items table",
        body: "[Search and compare every item on the items page](/items/).",
      },
    ],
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
    sections: [
      {
        id: "what-armour-plate",
        title: "What the armour plate does",
        body:
          "The armour plate is a Rare crafting material: riveted onto a Cuirass with a rivet kit it adds twelve armour, stacking to five in the pack at 1.1 kg each — which is why some players still call it kevlar. It is a material, not worn gear: the plate itself sits in the backpack until a bench work takes it, so its value is always measured against the cuirass page and the other armour on the [hunger items overview](/items/).",
        extra: "stats",
      },
      {
        id: "how-to-get-armour-plate",
        title: "How to get an armour plate: containers and named places",
        body:
          "No recipe produces one, so the armour plate comes from the world's chests. It is a Rare, so it turns up far less often than Common materials: the survey ties it to two named places, and the container table underneath counts the chests it can sit in per region — loot volume, never a drop chance. The [hunger maps guide](/maps/) marks where chests cluster, and both named places below are landmark sites, not roadside loot.",
        extra: "where",
        items: [
          { title: "Sombre Forest, the Star Fort: chests — verified", body: "The Star Fort is the forest's named place for the plate; it is a landmark chest site, so expect company." },
          { title: "Jacques Bridge, the bridgehead batteries: chests — verified", body: "The bridgehead batteries are the second named place in the records, on the far side of the bridge from the barge yard." },
          { title: "Enemy drops (Dregs, Waifs, Brutes) — unverified", body: "The compendium holds no enemy drop entry for the armour plate, so plan a chest route and treat kill loot as a bonus." },
        ],
      },
      {
        id: "worth-carrying",
        title: "Is the armour plate worth carrying?",
        body:
          "**Situational.** Only meaningful once a Cuirass is on the body; a plate carried alone is 1.1 kg of optimism. The decision rule the records support: pick the plate up only when you are already wearing or carrying a cuirass, or when the chest route to it costs nothing extra — the [beginner's guide](/beginners-guide/) says to leave landmark chest sites for a later run for exactly this reason, and the [item table](/items/#explorer) shows how few chests stand in each region before you commit. Once riveted, +12 armour is the cheapest protection upgrade in the beta.",
      },
    ],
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
    overviewNote:
      "At 2.0 kg each, budget your carry the same way as medicine: a [comfrey salve](/items/comfrey-salve/) and a [field bandage](/items/field-bandage/) weigh half an ingot together and keep a Gunsmith trip from ending in a bleed-out.",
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
    oneLiner:
      "Saltpeter drops from troughs and barrels on Sarlat Farm and at the Sombre Forest charcoal camp, and it is the crafting material the powder trades spend: two go into every Fougasse Charge.",
    alsoSpelled: "Saltpetre",
    title: "Saltpeter (Saltpetre) in HUNGER — Where to Find It & What It Crafts",
    metaDescription:
      "Where saltpetre drops in HUNGER, which quests need it, and what it crafts. Real spots, both spellings covered.",
    sections: [
      {
        id: "what",
        title: "What saltpeter is",
        body:
          "Saltpeter in HUNGER (players who search for hunger saltpetre land here) is a Common crafting material and the powder craft's binding reagent. It is not ammunition and you do not fire it: you carry it to a bench, where the site's item record lists its use as powder and Fougasse crafts. Powder is always short, so this always matters.",
        extra: "stats",
      },
      {
        id: "where-to-get-saltpeter",
        title: "Where to find saltpetre: maps and drop sources",
        body:
          "If you are asking where to get saltpeter in HUNGER, the short answer is the world's containers, by rarity. As a Common material it is eligible in troughs and barrels, which are among the most plentiful container kinds on the farm. Each line below is marked as the site's own records support it. The table shows counts of containers that can hold it, never drop chances, and the [region board on the maps guide](/maps/) shows where those container kinds concentrate.",
        extra: "where",
        items: [
          { title: "Sarlat Farm, the orchard terraces: troughs and barrels — verified", body: "The survey ties saltpeter to the orchard terraces; troughs on the farm's field edges hold most of the map's supply." },
          { title: "Sombre Forest, the charcoal camp: troughs and barrels — verified", body: "The camp is the second named place in the site's landmark records." },
          { title: "Other regions — unverified", body: "No other map has a named place for saltpeter in the site's records. The container table below shows where its two container kinds sit in each region." },
          { title: "Enemy drops (Dregs, Waifs, Brutes) — unverified", body: "The compendium holds no enemy drop entry for saltpeter, so plan a container route and treat any kill loot as a bonus." },
        ],
      },
      {
        id: "saltpeter-use",
        title: "What saltpeter is used for: gunpowder recipes and talents",
        body:
          "The saltpeter use that is confirmed in the site's recipe data is the Fougasse Charge: two units at an Artificer bench. The Powder Horn, the item every muzzle-loader fires from, is listed as found rather than crafted: the compendium has no bench recipe that turns saltpeter into a Powder Horn, so a gunpowder recipe in the strict sense is **unconfirmed** here. Three talents on the [talent tree](/talents/) belong beside a saltpeter run, and only one of them touches powder itself.",
        table: {
          columns: ["Craft", "Bench and skill", "Saltpeter per craft"],
          rows: [
            { cells: ["[Fougasse Charge](/items/fougasse/)", "Artificer bench · Artificer level 80", "2 (plus 1 Powder Horn, 1 Pitch)"] },
            { cells: ["Gunpowder or a Powder Horn", "unconfirmed", "unconfirmed"] },
          ],
        },
        items: [
          { title: "Powder Press (Survival, tier 4, level 32)", body: "Powder crafting +1 yield. This is the node that pays for a saltpeter run; see it in the [talents table](/talents/)." },
          { title: "Powder Discipline (Arms, tier 2, level 8)", body: "Black-powder haze −20%, so you can see your own shots indoors. It does not consume or save saltpeter." },
          { title: "Field Chemist (Survival, tier 3, level 16)", body: "Salve crafting +1 yield. It is a healing-craft node, not a powder one: listed here because players pair it with Powder Press on an Artificer build." },
        ],
      },
      {
        id: "powder-ingredients-compared",
        title: "Saltpeter against the other powder ingredients",
        body:
          "Three things go into the crafts around black powder, and they behave differently in the backpack. Saltpeter is the heavy raw material; the Powder Horn is the common ingredient every gun recipe and every Fougasse Charge also names. The site's item list has no page of its own for pitch, so its weight and stack are **unverified** here.",
        table: {
          columns: ["Ingredient", "Rarity", "Weight and stack", "Confirmed use"],
          rows: [
            { cells: ["[Saltpeter](/items/saltpeter/)", "Common", "0.8 kg · 15 per stack", "2 per Fougasse Charge"] },
            { cells: ["[Powder Horn](/items/powder-horn/)", "Uncommon", "0.6 kg · 20 charges", "Fires every muzzle-loader; 1 per Fougasse Charge"] },
            { cells: ["Pitch", "unverified", "unverified", "1 per Fougasse Charge"] },
          ],
        },
      },
      {
        id: "how-much-to-carry",
        title: "How much saltpeter to bring on a descent",
        body:
          "Count it by what you plan to make, not by the gun in your hand. A stack holds fifteen at 0.8 kg each, so a full stack weighs 12 kg: take it only on a run with a bench at the end. The conversions are simple: two saltpeter make one Fougasse Charge, so six makes three and a full stack makes seven with one left over; with Powder Press each craft yields one more. No firearm's loading or ammunition recipe in the compendium names saltpeter, so for every weapon below the direct figure is zero and the rest is unconfirmed.",
        table: {
          columns: ["Weapon", "Saltpeter it consumes directly", "What to carry instead"],
          rows: [
            { cells: ["[Flintlock Pistol](/items/flintlock-pistol/)", "0 (fires from a Powder Horn)", "1 Powder Horn: 20 charges, 0.6 kg"] },
            { cells: ["[Charleville Musket](/items/charleville-musket/)", "0", "1 Powder Horn and a Round Shot Pouch"] },
            { cells: ["[Bélier](/items/belier/)", "0 (its recipe uses Powder Horns)", "Powder Horns"] },
            { cells: ["Fougasse Charge (Artificer, level 80)", "2 per charge", "2 per charge planned; 15 in a stack"] },
          ],
        },
      },
      {
        id: "price",
        title: "Buying and selling price",
        body:
          "The site's item data carries no vendor price for saltpeter: neither the buy price at a camp market nor what the Chateau pays for it is recorded, so both are **unconfirmed**. What the data does say is its weight and stack: 0.8 kg each, fifteen to a stack. At 12 kg a full stack is a heavy thing to carry for a sale whose price is unknown; carry what your crafts need and leave the rest.",
      },
      {
        id: "faq",
        title: "Questions readers ask: where is hunger saltpetre",
        body: "Short answers on saltpeter: the spelling, whether a gun fires it, and where to look.",
        items: [
          { title: "Is saltpeter the same as hunger saltpetre?", body: "Yes. Saltpetre is the British spelling; the game's item is Saltpeter. Saltpeter and saltpetre are the same item, so both searches land on this page." },
          { title: "Where is saltpetre in HUNGER?", body: "In troughs and barrels. The named places are the orchard terraces on Sarlat Farm and the charcoal camp in the Sombre Forest." },
          { title: "Can I load a gun with saltpeter?", body: "No entry in the compendium loads a firearm with it directly. Guns fire Powder Horn charges; saltpeter's confirmed use is the Fougasse craft." },
          { title: "Which container holds the most saltpeter?", body: "Troughs and barrels are the two kinds that can hold it. The table in the first section shows each region's share." },
          { title: "Do enemies drop saltpeter?", body: "Unverified. The compendium records no enemy drop for it; loot the world's containers instead." },
          { title: "Where is hunger saltpetre on the item list?", body: "In the crafting materials, next to Powder Horn and Iron Ingot. The [item table](/items/) lists it among the crafting materials and every recipe that consumes it." },
        ],
      },
      {
        id: "related",
        title: "Related: the flintlock pistol and the full item list",
        body:
          "Most runs that pick up saltpeter carry a [Flintlock Pistol](/items/flintlock-pistol/) as the sidearm. For every other weapon, its ammo and its recipe, see the full [HUNGER item table](/items/).",
      },
    ],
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

/**
 * The thirteen item pages the owner asked to cross-link (orq_rci97kv17v),
 * in the owner's own order. Every page in this set renders a related-gear
 * section linking to the other twelve, so each target of the array is live
 * and linked from each sibling page.
 */
export const ITEM_LINK_SET = [
  "armour-plate",
  "mace",
  "spyglass",
  "fougasse",
  "lockpick",
  "marksman-spine",
  "comfrey-salve",
  "field-bandage",
  "iron-ingot",
  "provision-backpack",
  "round-shot",
  "storm-lantern",
  "tourniquet",
] as const;

/** The cross-link set in the owner's order, minus the page itself. */
export function itemLinkSetFor(slug: string): Item[] {
  return ITEM_LINK_SET.filter((setSlug) => setSlug !== slug)
    .map((setSlug) => itemBySlug(setSlug))
    .filter((item): item is Item => Boolean(item));
}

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
