import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { FaqList, SectionList } from "./SectionList";
import { MapsExplorer } from "./MapsExplorer";
import { RelatedGuides } from "./RelatedGuides";
import { MapsAtAGlance } from "./MapsAtAGlance";

// /maps/ — the map data page (parity T1, done-criteria D07). The explorer is
// the page's first screen after the one-line hero; the written sections
// (extraction camping, keys, sources) follow it.
export function MapsPage({ content, config }: NativeRouteProps) {
  const ctas = content.ctas ?? [];
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="article-page data-page">
        <div className="container">
          <header className="article-hero">
            {content.eyebrow ? <p className="eyebrow">{content.eyebrow}</p> : null}
            <h1>{content.h1}</h1>
            {content.heroText ? <p className="lede">{renderCopy(content.heroText)}</p> : null}
            {ctas.length > 0 ? (
              <div className="cta-row">
                {ctas.map((cta) => (
                  <a
                    key={cta.label}
                    className={cta.primary ? "btn btn-primary" : "btn btn-secondary"}
                    href={cta.href}
                  >
                    {cta.label}
                  </a>
                ))}
              </div>
            ) : null}
          </header>
          <section className="article-section explorer-section" aria-label="Region explorer">
            <MapsExplorer />
          </section>
          <div className="article-body">
            <SectionList sections={content.sections} after={{ "key-spots": <MapsAtAGlance /> }} />
            {content.faq?.length ? (
              <section className="article-section" id="faq">
                <h2>Questions readers ask</h2>
                <FaqList faq={content.faq} />
              </section>
            ) : null}
            <RelatedGuides
              links={[
                { href: "/loadouts/", label: "Loadouts: kits for every playstyle" },
                { href: "/talents/", label: "Talent list and tier gates" },
              ]}
            />
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}


function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
