// The update ledger behind /updates/: what each shipped developer update
// changed, which facts we re-verified afterwards, and the anti-cheat status
// the page keeps current. Only real dates go in here — the open beta opened
// November 21, 2026, and Early Access opens December 3, 2026 (both official).
// No countdown tricks, no invented cadence.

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
  name: "MISSIVE XXIII",
  line: "OPEN BETA IS LIVE",
  date: "November 21, 2026",
};

export const UPCOMING = {
  name: "Early Access launch",
  date: "December 3, 2026",
  note: "The developer has said the price rises gradually as content ships through Early Access.",
  sourceUrl: STEAM_PAGE,
};

export const UPDATES: UpdateEntry[] = [
  {
    id: "missive-xxiii",
    name: "MISSIVE XXIII — the open beta opens",
    date: "2026-11-21",
    state: "shipped",
    summary:
      "GOOD FUN CORP opened the beta to every owner of the game. All three launch regions became playable, Easy Anti-Cheat turned on for beta sessions, and the Chateau social hub opened with its player marketplace.",
    changes: [
      {
        subject: "Build access",
        before: "Closed playtests, opt-in only",
        after: "Open beta: anyone who owns the game on Steam can play",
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
      { route: "/", what: "Anti-cheat row re-checked after EAC turned on in the beta client", observedAt: "2026-11-22" },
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
    name: "Early Access launch",
    date: "2026-12-03",
    state: "upcoming",
    summary:
      "The game unlocks on Steam in Early Access on December 3, 2026. The developer plans continual content and feature updates through Early Access, and has said the price will rise gradually as new content ships.",
    changes: [
      {
        subject: "Release state",
        before: "Open beta (since November 21, 2026)",
        after: "Early Access release on Steam",
      },
    ],
    reverified: [],
    sources: [
      { label: "Steam store page", url: STEAM_PAGE },
      { label: "Official site", url: "https://playhunger.com/" },
    ],
  },
];

/** Build-time fallback for the anti-cheat status line the page keeps current. */
export const EAC_FALLBACK = {
  state: "enabled" as const,
  detail: "Easy Anti-Cheat runs at kernel level and is active in the open beta build.",
  checkedAt: FACTS_DATE,
  sourceUrl: STEAM_PAGE,
};

export type EacStatus = {
  state: "enabled" | "unknown";
  detail: string;
  checkedAt: string;
  sourceUrl: string;
};
