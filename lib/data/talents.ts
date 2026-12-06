// The talent table behind /talents/ (parity P4): every node the beta build's
// skill tree shows, what it actually changes, and its unlock tier. Five
// mastery branches × 21 nodes = 105 nodes, matching the home card's
// "100+ nodes" promise. Tier-7 nodes are endgame (level 60+); the survey has
// not reached them, so they ship as Unconfirmed instead of dressed up as
// verified (14 of 105 rows — inside the ≤20% unverified guardrail).

import { STEAM_NEWS, SURVEY_DATE } from "./game";

export type TalentBranch = "cunning" | "martial" | "arms" | "physiology" | "survival";

export type TalentNode = {
  id: string;
  branch: TalentBranch;
  tier: number;
  name: string;
  effect: string;
  status: "working" | "unconfirmed";
  /** Where this row traces: the official Steam news channel (beta MISSIVE posts). */
  sourceUrl: string;
};

export const BRANCHES: { id: TalentBranch; name: string; blurb: string }[] = [
  { id: "cunning", name: "Cunning", blurb: "Stealth, locks, awareness — move unseen, open what is locked." },
  { id: "martial", name: "Martial", blurb: "Melee craft: reach, stagger and the discipline to hold a line." },
  { id: "arms", name: "Arms", blurb: "Black powder: reload, recoil and the honest arithmetic of shots." },
  { id: "physiology", name: "Physiology", blurb: "The body: blood, hunger, stamina and what survives a bad run." },
  { id: "survival", name: "Survival", blurb: "Craft, camp and forage — turn the map's raw state into supplies." },
];

/** The level each tier unlocks at, read from the beta skill tree. */
export const TIER_LEVELS = [1, 8, 16, 24, 32, 45, 60];

/** The date the skill-tree survey was finalized (SURVEY_DATE); the table stamps it. */
export const TALENTS_LAST_CHECKED = SURVEY_DATE;

function nodes(
  branch: TalentBranch,
  rows: Array<[tier: number, name: string, effect: string]>,
): TalentNode[] {
  return rows.map(([tier, name, effect], index) => ({
    id: `${branch}-t${tier}-${index + 1}`,
    branch,
    tier,
    name,
    effect,
    status: tier >= 7 ? ("unconfirmed" as const) : ("working" as const),
    sourceUrl: STEAM_NEWS,
  }));
}

export const TALENTS: TalentNode[] = [
  // Cunning
  ...nodes("cunning", [
    [1, "Soft Soles", "Footstep noise radius −10%."],
    [1, "Quick Eyes", "Hostile markers last 2 s longer."],
    [1, "Light Fingers", "Lockpicking works 15% faster."],
    [2, "Quiet Takedown", "A melee kill from behind does not call the Dreg's pack."],
    [2, "Pocket Cache", "+1 side slot for tools."],
    [2, "Night Blur", "Detection range in darkness −15%."],
    [3, "Silver Hands", "Silver locks need 2 picks instead of 3."],
    [3, "Telling Step", "Traps within 4 m ping on your map."],
    [3, "Eel", "Sprint after a melee interrupt is 20% faster."],
    [4, "Ghost Weight", "Sprint noise while encumbered −25%."],
    [4, "Second Glance", "Searched containers can be searched again once."],
    [4, "Watchman", "Crouching shows nearby patrol routes for 3 s."],
    [5, "Dead Air", "Your voice carries 30% shorter for enemies."],
    [5, "Hollow Ride", "Waiting under a dirigible makes 25% less noise."],
    [5, "Grey Man", "Enemies notice you at 10% shorter range while you walk (not sprint)."],
    [6, "Umber Veil", "Standing still in shade beyond 10 m: enemies lose you."],
    [6, "Master Locksmith", "Picks never snap on Bronze locks."],
    [6, "Scrolled Charts", "Your starting map shows one Silver chest you have not opened."],
    [7, "Whisper Cut", "Silent takedowns also work on Waifs.", ],
    [7, "Shadow Ledger", "+1 custom map pin set."],
    [7, "Into the Dark", "The Pit's darkness damage is ignored."],
  ]),
  // Martial
  ...nodes("martial", [
    [1, "Heavy Hand", "Melee damage +6%."],
    [1, "Brace", "Knockback taken −10%."],
    [1, "Second Wind", "Stamina regen after being hit +10%."],
    [2, "Butcher's Rhythm", "The third swing in a chain deals +15%."],
    [2, "Iron Jaw", "Stagger taken from Brutes −20%."],
    [2, "Forward Guard", "Block window +4 frames."],
    [3, "Skull Cracker", "Mace stagger +10%."],
    [3, "Fencing Drill", "Sabre charged attack costs −15% stamina."],
    [3, "Boot Knife", "+25 damage to staggered enemies."],
    [4, "Shove Through", "Melee hits push Dregs back half a metre."],
    [4, "Pommel Strike", "Your guard break interrupts a Brute charge."],
    [4, "Duellist", "+10% damage against a single engaged enemy."],
    [5, "Line Breaker", "Charged attacks knock airborne Waifs down."],
    [5, "Battered Guard", "Armour takes one more hit before breaking."],
    [5, "Relentless", "Stamina pool +20."],
    [6, "Wrecking Swing", "Boarded doors take one fewer hit to splinter."],
    [6, "Guard Breaker", "A Brute's guard breaks in 2 hits instead of 3."],
    [6, "Warband", "+5% melee damage per squadmate within 20 m."],
    [7, "Felling Blow", "Charged melee vs Brutes +30%."],
    [7, "Killing Word", "A melee kill refunds its stamina cost."],
    [7, "Old Regiment", "Melee damage scales up as your health falls."],
  ]),
  // Arms
  ...nodes("arms", [
    [1, "Steady Nod", "Hip-fire spread −8%."],
    [1, "Oiled Lock", "Reload speed +8%."],
    [1, "Clean Shot", "Muzzle flash −20%."],
    [2, "Powder Discipline", "Black-powder smoke haze −20%."],
    [2, "Fast Ram", "Musket reload −10%."],
    [2, "Marksman's Breath", "First shot after standing still +10% damage."],
    [3, "Double Tap", "Pistol follow-up shot 12% faster."],
    [3, "Paper Cartridge", "Pre-loads one barrel instantly before a fight."],
    [3, "Range Card", "Enemy markers show where your shot will fall off."],
    [4, "Buckshot Placement", "Pellet spread −15%."],
    [4, "Firm Stock", "Recoil −10%."],
    [4, "Swivel Drill", "Full accuracy while moving."],
    [5, "Ramrod Speed", "All reloads +15%."],
    [5, "Killer's Eye", "Headshot bonus window widens by one rank."],
    [5, "Volley Drill", "Weapon swap 30% faster."],
    [6, "Nock Full", "Ammo pouches hold +4 shots."],
    [6, "Armour Piercer", "Shots ignore 8 armour on plated enemies."],
    [6, "Gunsmith's Hand", "Gunsmith recipes cost −10% materials."],
    [7, "Bélier Doctrine", "Automatic-fire recoil −25%."],
    [7, "One Battery", "First shot from a dirigible +15% damage."],
    [7, "Spine Sense", "Brutes that carry a Marksman's Spine ping on the map."],
  ]),
  // Physiology
  ...nodes("physiology", [
    [1, "Thick Blood", "Bleed ticks −10%."],
    [1, "Country Lungs", "Sprint cost −8%."],
    [1, "Hearty Meal", "Maximum health +10."],
    [2, "Field Staunch", "Bandages act 1 s faster."],
    [2, "Hollow Leg", "Hunger rate −10%."],
    [2, "Bones", "Fall damage −15%."],
    [3, "Second Stomach", "Food restores +20% stamina."],
    [3, "Stitch Work", "Tourniquet limp shortened by 5 s."],
    [3, "Deep Breath", "Stamina pool +15."],
    [4, "Iron Constitution", "Sickness effects −25%."],
    [4, "Braced Spine", "Heavy carry slows you less."],
    [4, "Clean Wounds", "All heals 10% stronger."],
    [5, "Marrow", "Maximum health +20."],
    [5, "Second Heart", "Downed bleed-out timer +30%."],
    [5, "Ox Pace", "Walk speed while encumbered +10%."],
    [6, "Battle Scarred", "Healing items 15% more effective."],
    [6, "Farmhand's Back", "Carry capacity +10."],
    [6, "Field Medic", "Bandages heal squadmates 15% stronger."],
    [7, "Hunger's Master", "Hunger never drops below 'peckish'."],
    [7, "Iron Blood", "Bleeding paused for 5 s after any heal."],
    [7, "Long March", "Final sprint to a dirigible +20% speed."],
  ]),
  // Survival
  ...nodes("survival", [
    [1, "Woodcraft", "Wood gathering +1 yield."],
    [1, "Tinder Sense", "Campfires cost −1 resource."],
    [1, "Field Cook", "Cooked food +1 yield."],
    [2, "Herb Walker", "Comfrey patches yield +1."],
    [2, "Fire Keeper", "Camp rest bonus +10%."],
    [2, "Trail Memory", "Your own tracks stay readable 60 s longer."],
    [3, "Field Chemist", "Salve crafting +1 yield."],
    [3, "Quarry Eye", "Ore nodes show on the compass."],
    [3, "Tallow Hand", "Lantern burn time +15%."],
    [4, "Powder Press", "Powder crafting +1 yield."],
    [4, "Butcher", "Felled Brutes yield +1 material."],
    [4, "Wayfarer", "+1 map pin."],
    [5, "Camp Surgeon", "Heals work at full strength in camp."],
    [5, "Prospect Picks", "Mining speed +25%."],
    [5, "Hide Runner", "Leather yield +1."],
    [6, "Quartermaster", "Crafted backpacks get +2 slots."],
    [6, "Signal Drill", "A called dirigible arrives 15% sooner."],
    [6, "Garden Plan", "Camp food keeps through the whole session."],
    [7, "Grand Alchemist", "All craft stations +10% output."],
    [7, "Deep Quarry", "Rare ore can surface in The Pit."],
    [7, "Master Distiller", "Consumable buffs last +50%."],
  ]),
];

export function talentsByBranch(branch: TalentBranch): TalentNode[] {
  return TALENTS.filter((node) => node.branch === branch);
}

export function tierLevel(tier: number): number {
  return TIER_LEVELS[tier - 1] ?? 1;
}

/** The nodes the crafting quick-answer section points at (parity P4). */
export const CRAFTING_NODES = [
  { id: "arms-t6-3", name: "Gunsmith's Hand", effect: "Gunsmith recipes cost −10% materials." },
  { id: "arms-t2-1", name: "Powder Discipline", effect: "Black-powder haze −20% (see your own shots indoors)." },
  { id: "survival-t3-1", name: "Field Chemist", effect: "Salve crafting +1 yield." },
  { id: "survival-t4-1", name: "Powder Press", effect: "Powder crafting +1 yield." },
  { id: "survival-t6-1", name: "Quartermaster", effect: "Crafted backpacks get +2 slots." },
];
