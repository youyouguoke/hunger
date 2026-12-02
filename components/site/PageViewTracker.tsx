// Fires the platform page_view event once per page load (entrance detection:
// only when the document is actually visible). Aggregate mode: no session id,
// nothing stored on the device.

"use client";

import { useEffect } from "react";
import { trackPageView } from "@/lib/events";

export function PageViewTracker() {
  useEffect(() => {
    if ((document.visibilityState as string) === "prerender") {
      const onVisible = () => {
        if (document.visibilityState === "visible") {
          document.removeEventListener("visibilitychange", onVisible);
          trackPageView();
        }
      };
      document.addEventListener("visibilitychange", onVisible);
      return () => document.removeEventListener("visibilitychange", onVisible);
    }
    trackPageView();
  }, []);
  return null;
}
