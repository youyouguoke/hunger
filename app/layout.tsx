// Importing globals.css is what pulls the Tailwind theme into Next's CSS
// pipeline (compiled, hashed, and linked into the document head). PageRenderer
// owns <html>/<head>, but Next 16 hoists imported stylesheets into the
// rendered head via React's stylesheet precedence, so the link lands beside
// the site's recipe sheet.
import "./globals.css";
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
      <AnalyticsTags />
      {children}
      {/* Ad chrome (P26): the consent prompt and the siteConfig.ads mounts.
          It renders nothing: this site's Adsterra wiring is the backend
          secrets ADSTERRA_POPUNDER_CODE / ADSTERRA_SOCIAL_BAR_CODE, injected
          by worker.mjs before </head> / </body> on production pages only
          (owner requests orq_r10f0y3w11, orq_rhqsn11aav). Keeping this mount
          silent is what stops the two paths from ever double-injecting. */}
      <AdChrome ads={readAdsConfig(siteConfig)} />
    </>
  );
}
