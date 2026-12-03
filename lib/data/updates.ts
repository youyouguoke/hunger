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
  name: "MISSIVE XXIII",
  line: "OPEN BETA RAN NOVEMBER 27–29",
  date: "November 27, 2026",
  iso: "2026-11-27",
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
    name: "Early Access launch",
    date: "2026-12-03",
    state: "upcoming",
    summary:
      "The game unlocks on Steam in Early Access on December 3, 2026. The developer plans continual content and feature updates through Early Access, and has said the price will rise gradually as new content ships.",
    changes: [
      {
        subject: "Release state",
        before: "Open beta (ran November 27–29, 2026)",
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
  detail: "Easy Anti-Cheat runs at kernel level; it was active throughout the open beta's November 27–29 run and ships with Early Access on December 3.",
  checkedAt: FACTS_DATE,
  sourceUrl: STEAM_PAGE,
};

export type EacStatus = {
  state: "enabled" | "unknown";
  detail: string;
  checkedAt: string;
  sourceUrl: string;
};
