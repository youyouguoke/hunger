"use client";

// The home page's return path (growth brief): a returning visitor gets a
// one-line greeting and a link straight back to the section they last used —
// by default the verified-facts ledger under the hero. A first-time visitor
// sees nothing: the module renders no empty frame. The signal is the
// cookieless local first-visit date from lib/events.ts; Do Not Track and
// Global Privacy Control browsers are never marked and never see the module.

import { useEffect, useState } from "react";
import { lastTool, trackEvent, visitSignalOnce, type LastTool } from "@/lib/events";
import type { UiStrings } from "@/lib/ui-strings";

type ReturnPathStrings = UiStrings["returnPath"];

export function ReturnPath({
  fallbackTool,
  strings,
}: {
  fallbackTool: LastTool;
  strings: ReturnPathStrings;
}) {
  const [tool, setTool] = useState<LastTool | null>(null);

  useEffect(() => {
    const signal = visitSignalOnce();
    if (signal.status !== "returning") return;
    const target = lastTool() ?? fallbackTool;
    setTool(target);
    // The return signal joins the same pipeline as the funnel events: one
    // dataLayer push plus one anonymous row for the site's own counts.
    trackEvent("return_visit", {
      visit_status: "returning",
      last_tool: target.id,
      days_since_first_visit: signal.daysSinceFirstVisit,
    });
  }, [fallbackTool]);

  if (!tool) return null;

  return (
    <aside className="returnpath" aria-label={strings.ariaLabel}>
      <div className="container returnpath-inner">
        <p>{strings.greeting}</p>
        <a className="btn btn-secondary" href={tool.href}>
          {strings.linkTemplate.replace("{tool}", tool.label)}
        </a>
      </div>
    </aside>
  );
}
