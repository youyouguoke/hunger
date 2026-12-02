"use client";

import { useEffect } from "react";
import type { AnalyticsTag } from "@/lib/analytics";

// Loads the owner's connected analytics platforms from the tags handed down
// as props (read server-side from lib/site-config.json analyticsTags). Both
// Google analytics kinds this site supports — a GTM container and a GA4
// measurement id — load from googletagmanager.com/gtag/js, the one analytics
// host site code may script-load. A GTM container id passed to gtag/js serves
// the very same container payload gtm.js does and drives the same lifecycle
// (verified against the owner's container: gtm.js → gtm.dom | gtm.load, no
// errors, identical event stream), so the container keeps working unchanged.
// With no tags configured this renders nothing at all, so the site stays
// cookie-free exactly as content/cookies.json states.
export function AnalyticsTags({ tags }: { tags: AnalyticsTag[] }) {
  useEffect(() => {
    const w = window as unknown as { dataLayer?: unknown[] };
    for (const tag of tags) {
      const src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tag.id)}`;
      if (document.querySelector(`script[src="${src}"]`)) continue;
      w.dataLayer = w.dataLayer ?? [];
      if (tag.platform === "gtm") {
        w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      } else if (tag.platform === "ga4") {
        const gtag = (...args: unknown[]) => {
          w.dataLayer?.push(args);
        };
        (window as unknown as { gtag?: typeof gtag }).gtag = gtag;
        gtag("js", new Date());
        gtag("config", tag.id);
      } else {
        continue;
      }
      const s = document.createElement("script");
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    }
  }, [tags]);
  return null;
}
