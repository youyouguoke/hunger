// Ad-network monetization (owner principle P48, ads-only per T6 — no paid
// tier anywhere). Two placements, one instance each, exactly where the
// network asks for them:
//   1. Adsterra Popunder, injected once into <head>
//   2. Adsterra Social Bar, injected once at the end of <body>
// Both codes come from lib/site-config.json "ads" (popunderUrl,
// socialBarUrl). AdScriptMount injects them only after the visitor clicks
// "Allow ads" in the consent banner (localStorage key hgg.ad-consent,
// withdrawable on the Cookies page); no backend secret is involved and no
// native banner is configured (the owner declined it). With a URL missing
// that slot renders nothing.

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
