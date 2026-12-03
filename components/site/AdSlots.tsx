// Ad-network monetization structure (owner principle P26 / done-criteria D10,
// ads-only per T6 — no paid tier anywhere). Three placements per page, one
// instance each, exactly where the contract allows them:
//   1. popunder loader injected before </head>  (every page, production only)
//   2. social-bar loader injected above </body> (every page, production only)
//   3. native banner widget in the body, only at the placements the pricing
//      contract allows: after a detail page's body, the desktop sidebar of a
//      table page, and the bottom of the updates page.
//
// The owner's ad network is not connected yet (no publisher id in Studio), so
// `siteConfig.ads` is undefined and every component here renders nothing at
// all — no script tags, no banner, no consent prompt — and the site works
// exactly as it does today (owner decision, 2026-12-02). When the owner
// connects the network, the fields below are filled and these slots go live
// without another code change. Ad scripts load only after the visitor's
// functional ad-consent choice (cookies page contract), which is remembered
// locally and withdrawable from the banner's own controls.

"use no components directive here — this file is server-safe; the client parts are marked.";

import { AdConsentGate, AdScriptMount, type AdSlotPlacement } from "./AdScriptMount";

export type AdsConfig = {
  popunderUrl?: string;
  socialBarUrl?: string;
  nativeZoneUrl?: string;
  adsTxt?: string;
};

export function readAdsConfig(config: { ads?: AdsConfig } | undefined): AdsConfig | undefined {
  const ads = config?.ads;
  if (!ads || (!ads.popunderUrl && !ads.socialBarUrl && !ads.nativeZoneUrl)) return undefined;
  return ads;
}

/** Renders nothing unless an ad network is connected (siteConfig.ads). */
export function AdChrome({ ads }: { ads: AdsConfig | undefined }) {
  if (!ads) return null;
  return (
    <>
      <AdScriptMount kind="popunder" url={ads.popunderUrl} />
      <AdScriptMount kind="social-bar" url={ads.socialBarUrl} />
      <AdConsentGate />
    </>
  );
}

/**
 * In-body native banner slot. placement must be one of the allowed spots:
 * "detail-after" (item detail pages), "table-sidebar" (desktop sidebar of
 * table pages — hidden below 1000px so mobile never carries an in-body ad),
 * "updates-bottom". One per page, at most.
 */
export function NativeBannerSlot({
  ads,
  placement,
}: {
  ads: AdsConfig | undefined;
  placement: AdSlotPlacement;
}) {
  if (!ads?.nativeZoneUrl) return null;
  return (
    <aside className={`ad-slot ad-${placement}`} data-ad-placement={placement} aria-label="Sponsored">
      <AdScriptMount kind="native" url={ads.nativeZoneUrl} placement={placement} />
    </aside>
  );
}
