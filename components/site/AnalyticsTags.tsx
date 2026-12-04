// The owner's analytics measurement (lib/site-config.json, key
// analyticsTags), loaded once per page by this one component of the root
// layout. Production build only: NEXT_PUBLIC_BUILD_ENV is inlined at build
// time ("production" for the live site's compile, "preview" otherwise), so a
// preview build never loads analytics at all. The component renders nothing;
// its effect appends each vendor tag to <head> when — and only when — that
// key is configured in the owner's settings. The vendor bootstraps (GA4's
// dataLayer, GTM's dataLayer and gtag shim, Clarity's queue) are ordinary
// code below, never script text.
// The only addresses this file writes are the vendor endpoints above;
// Plausible's src and domain are read from the config, never written here.

"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

type AnalyticsTagsConfig = {
  ga4?: unknown;
  gtm?: unknown;
  clarity?: unknown;
  cloudflare?: unknown;
  plausible?: { src?: unknown; domain?: unknown } | null;
};

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

const tagId = (value: unknown): string =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : "";

export function AnalyticsTags() {
  useEffect(() => {
    // The production build only (NEXT_PUBLIC_BUILD_ENV=production): a
    // preview, a dev server or any other compile loads no analytics.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

    const tags = (siteConfig as unknown as { analyticsTags?: AnalyticsTagsConfig | null })
      .analyticsTags;
    if (!tags) return;

    const loadScript = (src: string, attrs?: Record<string, string>) => {
      if (document.querySelector(`script[src="${src}"]`)) return;
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [name, value] of Object.entries(attrs ?? {})) {
        script.setAttribute(name, value);
      }
      document.head.appendChild(script);
    };

    // GA4 (analyticsTags.ga4): the gtag.js bootstrap as ordinary code, then
    // the loader script.
    const ga4 = tagId(tags.ga4);
    if (ga4) {
      const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () {
        (w.dataLayer as unknown[]).push(arguments);
      };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
      loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
    }

    // Google Tag Manager (analyticsTags.gtm): the container snippet's
    // bootstrap as ordinary code — window.dataLayer, the standard gtm.start
    // event, and a gtag shim that pushes its arguments into dataLayer — then
    // the gtm.js loader. A GTM- container must load gtm.js; it never goes
    // through the GA4 gtag.js loader above, which is for G- ids only.
    const gtm = tagId(tags.gtm);
    if (gtm) {
      const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      w.gtag = function () {
        (w.dataLayer as unknown[]).push(arguments);
      };
      w.gtag("js", new Date());
      loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`);
    }

    // Microsoft Clarity (analyticsTags.clarity): the queue bootstrap as
    // ordinary code, then the tag loader.
    const clarity = tagId(tags.clarity);
    if (clarity) {
      const w = window as unknown as { clarity?: ClarityFn };
      if (!w.clarity) {
        w.clarity = function () {
          const bootstrap = w.clarity as ClarityFn;
          bootstrap.q = bootstrap.q || [];
          bootstrap.q.push(arguments);
        };
      }
      loadScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`);
    }

    // Cloudflare Web Analytics (analyticsTags.cloudflare): the beacon with
    // its token as the data-cf-beacon attribute.
    const cloudflare = tagId(tags.cloudflare);
    if (cloudflare) {
      loadScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: cloudflare }),
      });
    }

    // Plausible (analyticsTags.plausible): src and domain both read from the
    // owner's config.
    const plausibleSrc = tagId(tags.plausible?.src);
    const plausibleDomain = tagId(tags.plausible?.domain);
    if (plausibleSrc) {
      loadScript(plausibleSrc, plausibleDomain ? { "data-domain": plausibleDomain } : undefined);
    }
  }, []);

  return null;
}
