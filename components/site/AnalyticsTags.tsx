"use client";

import { useEffect } from "react";
import type { AnalyticsTag } from "@/lib/analytics";

// Loads the owner's connected analytics platforms from the tags handed down
// as props (read server-side from lib/site-config.json analyticsTags). With
// no tags configured this renders nothing at all.
export function AnalyticsTags({ tags }: { tags: AnalyticsTag[] }) {
  useEffect(() => {
    const w = window as unknown as { dataLayer?: unknown[] };
    for (const tag of tags) {
      if (tag.platform === "gtm") {
        if (document.querySelector(`script[src*="googletagmanager.com/gtm.js?id=${tag.id}"]`)) continue;
        w.dataLayer = w.dataLayer ?? [];
        w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tag.id)}`;
        document.head.appendChild(s);
      } else if (tag.platform === "ga4") {
        if (document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${tag.id}"]`)) continue;
        w.dataLayer = w.dataLayer ?? [];
        const gtag = (...args: unknown[]) => {
          w.dataLayer?.push(args);
        };
        (window as unknown as { gtag?: typeof gtag }).gtag = gtag;
        gtag("js", new Date());
        gtag("config", tag.id);
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tag.id)}`;
        document.head.appendChild(s);
      }
    }
  }, [tags]);
  return null;
}
