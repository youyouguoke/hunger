// The site's own event pipeline (owner-accounts.md): every interactive surface
// reports through window.__shipsiteEvents and POSTs to the site's Worker at
// /api/_site/events, which stores rows in D1 (shipsite_events). The same
// events are pushed into the GTM dataLayer as standard gtag event objects
// ({ event: "task_start", ... }) so the owner's container can measure the
// visit→use→result→export funnel. This file never loads GTM itself — the
// container is loaded by the layout's AnalyticsTags component (production
// builds only) — so when it is absent (a preview build) the dataLayer is
// only the queue below.
//
// Return visits stay cookieless: one localStorage marker holds the date of
// the browser's first visit, and a second the last tool section it used — no
// identifier, no account, nothing personal, and neither ever leaves the
// browser. Browsers that send Do Not Track or Global Privacy Control get no
// marker at all, as the cookie policy promises.

type EventProps = Record<string, unknown>;

declare global {
  interface Window {
    __shipsiteEvents?: Array<Record<string, unknown>>;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
  }
}

const FIRST_SEEN_KEY = "hgg_first_visit";
const LAST_TOOL_KEY = "hgg_last_tool";

export type VisitSignal = {
  status: "new" | "returning";
  firstSeenAt: string | null;
  daysSinceFirstVisit: number | null;
};

export type LastTool = { id: string; label: string; href: string };

function privacyDeclined(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string | null };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode or blocked storage: the signal simply stays "new".
  }
}

let cachedSignal: VisitSignal | null = null;

// Read once per page: the cookieless new-vs-returning signal. The first visit
// writes its date; any later visit reads it and reports "returning".
export function visitSignalOnce(): VisitSignal {
  if (cachedSignal) return cachedSignal;
  if (typeof window === "undefined" || privacyDeclined()) {
    cachedSignal = { status: "new", firstSeenAt: null, daysSinceFirstVisit: null };
    return cachedSignal;
  }
  const firstSeen = safeGet(FIRST_SEEN_KEY);
  if (firstSeen) {
    const seen = Date.parse(firstSeen);
    const days = Number.isFinite(seen) ? Math.max(0, Math.floor((Date.now() - seen) / 86_400_000)) : 0;
    cachedSignal = { status: "returning", firstSeenAt: firstSeen, daysSinceFirstVisit: days };
  } else {
    const now = new Date().toISOString();
    safeSet(FIRST_SEEN_KEY, now);
    cachedSignal = { status: "new", firstSeenAt: now, daysSinceFirstVisit: 0 };
  }
  return cachedSignal;
}

// The home page's return path: remember the tool section a visitor last
// started, so a later visit can link straight back to it (the section id and
// its public title only — never the query text).
export function rememberTool(tool: LastTool): void {
  if (typeof window === "undefined" || privacyDeclined()) return;
  safeSet(LAST_TOOL_KEY, JSON.stringify(tool));
}

export function lastTool(): LastTool | null {
  if (typeof window === "undefined") return null;
  const raw = safeGet(LAST_TOOL_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<LastTool>;
    if (typeof parsed.id !== "string" || typeof parsed.href !== "string") return null;
    return {
      id: parsed.id,
      href: parsed.href,
      label: typeof parsed.label === "string" && parsed.label ? parsed.label : parsed.id,
    };
  } catch {
    return null;
  }
}

// Standard gtag event object for the owner's GTM container: the message's
// `event` key is what GTM custom-event triggers match, and the other fields
// arrive as data-layer variables. The queue always exists (created here when
// the container is not installed), so a push never loses an event.
function pushDataLayer(name: string, props: EventProps): void {
  const dataLayer = (window.dataLayer = window.dataLayer ?? []);
  dataLayer.push({ event: name, ...props });
}

export function trackEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  const entry: Record<string, unknown> = {
    name,
    path: window.location.pathname,
    props,
    occurredAt: new Date().toISOString(),
  };
  window.__shipsiteEvents = window.__shipsiteEvents ?? [];
  window.__shipsiteEvents.push(entry);
  try {
    pushDataLayer(name, { path: entry.path, ...props });
  } catch {
    // Reporting must never break the page.
  }
  try {
    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);
  } catch {
    // Reporting must never break the page.
  }
  const body = JSON.stringify({ name, path: entry.path, props });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/_site/events", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/_site/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: true,
      });
    }
  } catch {
    // Reporting must never break the page.
  }
}

export function trackPageView(): void {
  const signal = visitSignalOnce();
  trackEvent("page_view", {
    title: document.title,
    visit_status: signal.status,
    days_since_first_visit: signal.daysSinceFirstVisit,
  });
}
