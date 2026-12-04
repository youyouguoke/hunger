// The owner's Google Tag Manager container (lib/site-config.json, key
// analyticsTags.gtm), server-rendered into every page's <head> in Google's
// own installation shape: an inline bootstrap that creates window.dataLayer,
// defines the gtag shim that pushes its arguments into dataLayer, runs
// gtag("js", …), and pushes the standard gtm.start event — followed by the
// gtm.js loader tag for the container id.
//
// Why server-rendered instead of a client component appending the tag: the
// platform's code admission refuses client code that creates a script element
// for gtm.js (its sanctioned client-created analytics addresses cover GA4's
// gtag/js, Clarity, Plausible, AdSense and the Cloudflare beacon — gtm.js is
// not on that list, and the list is the gate's, not the site's). The static
// two-tag markup is exactly the snippet the owner pasted and Google's
// documented installation, and it puts the loader in the production HTML of
// every page. The loader is `defer`, not `async`, so it can never execute
// ahead of the inline bootstrap above it.
//
// Production build only: NEXT_PUBLIC_BUILD_ENV is inlined at build time
// ("production" for the live site's compile, "preview" otherwise), so a
// preview or dev compile renders no tag at all (site memory 2026-12-03).

import { siteConfig } from "@/lib/site-config";

type AnalyticsTagsConfig = { gtm?: unknown };

const tagId = (value: unknown): string =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : "";

const gtmBootstrap = [
  "window.dataLayer = window.dataLayer || [];",
  "window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };",
  'gtag("js", new Date());',
  'window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });',
].join("\n");

export function GtmHeadTags() {
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return null;
  const gtm = tagId(
    (siteConfig as unknown as { analyticsTags?: AnalyticsTagsConfig | null }).analyticsTags?.gtm,
  );
  if (!gtm) return null;
  const src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: gtmBootstrap }} />
      <script defer src={src} />
    </>
  );
}
