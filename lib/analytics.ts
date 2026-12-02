// Server-side read of the analytics ids the owner connected in Studio
// (lib/site-config.json analyticsTags). Pages never load a third-party script
// themselves; the tags are handed to AnalyticsBootstrap as props, which loads
// the matching platform only when an id is actually configured. None is
// configured for this site today, so nothing is loaded and the site stays
// cookie-free, exactly as content/cookies.json states.

import { siteConfig } from "./site-config";

export type AnalyticsTag = { platform: string; id: string };

export function analyticsTags(): AnalyticsTag[] {
  const raw = (siteConfig as unknown as { analyticsTags?: unknown }).analyticsTags;
  if (!raw || typeof raw !== "object") return [];
  return Object.entries(raw as Record<string, unknown>)
    .filter(([, id]) => typeof id === "string" && id.trim().length > 0)
    .map(([platform, id]) => ({ platform, id: String(id) }));
}
