// The site's own event pipeline (owner-accounts.md): every interactive surface
// reports through window.__shipsiteEvents and POSTs to the site's Worker at
// /api/_site/events, which stores rows in D1 (shipsite_events). Aggregate
// pages run with no session id and nothing stored on the device.

type EventProps = Record<string, unknown>;

declare global {
  interface Window {
    __shipsiteEvents?: Array<Record<string, unknown>>;
  }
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
  trackEvent("page_view", { title: document.title });
}
