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
      {/* Ad chrome (P26): the consent prompt and the siteConfig.ads mounts.
          The Adsterra Popunder and Social Bar codes come from
          lib/site-config.json "ads" (popunderUrl, socialBarUrl); AdScriptMount
          injects each once per page - popunder into head, social bar into
          body - only after the visitor clicks "Allow ads" (owner requests
          orq_r10f0y3w11, orq_rhqsn11aav, orq_r1vmkgi35z). No backend secret
          is involved. */}
      {/* The consent bar is SSR'd in flow above the page, so it never covers
          page text. Before first paint this hides it when the visitor already
          answered (hgg.ad-consent), so returning visitors see no jump. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(localStorage.getItem('hgg.ad-consent'))document.documentElement.classList.add('ad-consent-known')}catch(e){}",
        }}
      />
      <AdChrome ads={readAdsConfig(siteConfig)} />
      {children}
    </>
  );
}
