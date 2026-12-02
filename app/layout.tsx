// Importing globals.css is what pulls the Tailwind theme into Next's CSS
// pipeline (compiled, hashed, and linked into the document head). PageRenderer
// owns <html>/<head>, but Next 16 hoists imported stylesheets into the
// rendered head via React's stylesheet precedence, so the link lands beside
// the site's recipe sheet.
import "./globals.css";
import { analyticsTags } from "@/lib/analytics";
import { AnalyticsTags } from "@/components/site/AnalyticsTags";
import { siteConfig } from "@/lib/site-config";
import { AdChrome, readAdsConfig } from "@/components/site/AdSlots";

export const metadata = {
  title: "HUNGER Game Guide — Items, Maps & Updates (Unofficial)",
  description:
    "A free, unofficial HUNGER game guide: every launch fact hand-checked against official sources and stamped with the date it was last verified.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnalyticsTags tags={analyticsTags()} />
      {children}
      {/* Ad chrome (P26): the popunder/social-bar mounts and the consent
          prompt on every page. Renders nothing until the owner's ad network
          is connected in Studio (siteConfig.ads) — the recorded decision is
          scripts silent, site unchanged, until that key arrives. */}
      <AdChrome ads={readAdsConfig(siteConfig)} />
    </>
  );
}
