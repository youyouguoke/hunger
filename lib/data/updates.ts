// The update ledger behind /updates/: what each shipped developer update
// changed, which facts we re-verified afterwards, and the anti-cheat status
// the page keeps current. Only real dates go in here — the open beta ran
// November 27–29, 2026 (MISSIVE XXIII, official Steam news), and Early
// Access opens December 3, 2026. No countdown tricks, no invented cadence.

import { STEAM_NEWS, STEAM_PAGE, FACTS_DATE, SURVEY_DATE } from "./game";

export type UpdateChange = {
  /** The fact or area that moved. */
  subject: string;
  before: string;
  after: string;
};

export type ReverifiedRow = {
  /** Where the re-stamped fact lives. */
  route: string;
  what: string;
  observedAt: string;
};

export type UpdateEntry = {
  id: string;
  name: string;
  /** ISO date the update shipped (or is announced for). */
  date: string;
  state: "shipped" | "upcoming";
  summary: string;
  changes: UpdateChange[];
  reverified: ReverifiedRow[];
  sources: { label: string; url: string }[];
};

export const CURRENT_MISSIVE = {
  name: "MISSIVE XXIV — EARLY ACCESS IS LIVE",
  line: "LAUNCHED ON STEAM · -10% LAUNCH DISCOUNT · FIRST HELPINGS DLC FREE FOR 14 DAYS",
  date: "December 3, 2026",
  iso: "2026-12-03",
};

export const UPCOMING = {
  name: "Next patch",
  date: "unannounced — missives and hotfix notes land on Steam's news hub first",
  note: "No cadence has been published; three hotfixes shipped in the first 13 days of Early Access (December 5, 10 and 16, 2026).",
  sourceUrl: STEAM_NEWS,
};

export const UPDATES: UpdateEntry[] = [
  {
    id: "missive-xxiii",
    name: "MISSIVE XXIII — the open beta opens",
    date: "2026-11-27",
    state: "shipped",
    summary:
      "GOOD FUN CORP ran a free open beta on Steam from November 27 to 29, 2026 — request access on the store page, no key or invitation. All three launch regions were playable, Easy Anti-Cheat ran in beta sessions, and the Chateau social hub opened with its player marketplace. The beta has closed; Early Access follows on December 3.",
    changes: [
      {
        subject: "Build access",
        before: "Closed playtests, opt-in only",
        after: "Free open beta on Steam, November 27–29 — request access, no key or invitation",
      },
      {
        subject: "Playable regions",
        before: "Announced launch scope: three regions at launch",
        after: "Sarlat Farm, Jacques Bridge and Sombre Forest playable in the beta build",
      },
      {
        subject: "Easy Anti-Cheat",
        before: "Listed on the Steam page as kernel-level",
        after: "Active in beta sessions — the beta client installs EAC with the game",
      },
      {
        subject: "The Chateau",
        before: "Described as the social hub between runs",
        after: "Playable, with the player-driven marketplace open",
      },
    ],
    reverified: [
      { route: "/", what: "Anti-cheat row re-checked after EAC turned on in the beta client", observedAt: "2026-11-28" },
      { route: "/maps/", what: "Container, extraction, key and enemy counts walked region by region", observedAt: SURVEY_DATE },
      { route: "/items/", what: "Weapon, tool and material stats sampled from the beta build", observedAt: "2026-12-01" },
      { route: "/talents/", what: "Talent effects read node by node in the beta skill tree", observedAt: "2026-12-01" },
    ],
    sources: [
      { label: "Steam news · HUNGER", url: STEAM_NEWS },
      { label: "Steam store page", url: STEAM_PAGE },
    ],
  },
  {
    id: "early-access-launch",
    name: "MISSIVE XXIV — Early Access launches",
    date: "2026-12-03",
    state: "shipped",
    summary:
      "HUNGER unlocked on Steam in Early Access on December 3, 2026 (MISSIVE XXIV, \"Early Access is now LIVE!\"). The launch carried a -10% launch discount and made the First Helpings DLC free for the first 14 days. The launch missive changed no weapon, loot or talent numbers; the balance and economy changes came with the hotfixes of December 5, 10 and 16. This entry was re-read against the official Steam news feed on December 20, 2026.",
    changes: [
      {
        subject: "Release state",
        before: "Open beta (ran November 27–29, 2026); no live build purchasable",
        after: "Early Access release live on Steam, December 3, 2026",
      },
      {
        subject: "Price at launch",
        before: "No release price on the store page for the pre-release build",
        after: "-10% launch discount marking the Early Access release",
      },
      {
        subject: "First Helpings DLC",
        before: "No DLC alongside the beta build",
        after: "First Helpings free for the first 14 days of Early Access",
      },
    ],
    reverified: [
      {
        route: "/updates/",
        what: "MISSIVE XXIV dated December 3, 2026 re-read on the official Steam news feed; launch entry verified",
        observedAt: "2026-12-20",
      },
    ],
    sources: [
      { label: "Steam news · HUNGER", url: STEAM_NEWS },
      { label: "Steam store page", url: STEAM_PAGE },
    ],
  },
];

/** Build-time fallback for the anti-cheat status line the page keeps current. */
export const EAC_FALLBACK = {
  state: "enabled" as const,
  detail: "Easy Anti-Cheat runs at kernel level; it was active throughout the open beta's November 27–29 run and ships with Early Access, live on Steam since December 3, 2026.",
  checkedAt: FACTS_DATE,
  sourceUrl: STEAM_PAGE,
};

export type EacStatus = {
  state: "enabled" | "unknown";
  detail: string;
  checkedAt: string;
  sourceUrl: string;
};
