import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { CRAFTING_NODES, TALENTS, tierLevel, type TalentNode } from "@/lib/data/talents";
import type { NativeRouteProps } from "./registry";
import { FaqList, SectionList } from "./SectionList";
import { TalentsTable } from "./TalentsTable";
import { RelatedGuides } from "./RelatedGuides";

export function TalentsPage({ content, config }: NativeRouteProps) {
  const ctas = content.ctas ?? [];
  // CRAFTING_NODES carries { id, name, effect } entries; resolve each against
  // TALENTS so the quick-answer table shows the same verified row (branch,
  // gate, status, source link) as the main table — one source of truth.
  const crafting = (Array.isArray(CRAFTING_NODES) ? CRAFTING_NODES : [])
    .map((entry) => TALENTS.find((node) => node.id === entry.id))
    .filter((node): node is TalentNode => Boolean(node));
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
                  <a key={cta.label} className={cta.primary ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>{cta.label}</a>
                ))}
              </div>
            ) : null}
          </header>
          <section className="article-section" id="talent-table">
            <h2>Browse every talent</h2>
            <TalentsTable />
          </section>
          <div className="article-body">
            <section className="article-section" id="crafting-quick">
              <h2>Crafting, answered fast</h2>
              <p>
                Yes — the Artificer line builds traps and explosives from the start. The Fougasse charge, a dig-in blast trap, comes off the
                Artificer bench at skill 80; the Gunsmith bench covers every firearm recipe in the compendium. Every recipe we have verified
                sits on the <a href="/items/">items list</a>, the <a href="/items/fougasse/">Fougasse charge</a> included.
              </p>
              {crafting.length > 0 ? (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Node</th>
                        <th scope="col">Family</th>
                        <th scope="col">Gate</th>
                        <th scope="col">What it changes</th>
                        <th scope="col">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {crafting.map((node) => (
                        <tr key={node.id}>
                          <th scope="row">{node.name}</th>
                          <td>{node.branch}</td>
                          <td>Level {tierLevel(node.tier)}</td>
                          <td>{node.effect}</td>
                          <td><a className="source-link" href={node.sourceUrl}>Source</a></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
              <p className="table-note">These are the talent nodes that change craft yields, station costs or powder output. Everything else on the tree is in the table above.</p>
            </section>
            <SectionList sections={content.sections} />
            {content.faq?.length ? (
              <section className="article-section" id="faq">
                <h2>Questions readers ask</h2>
                <FaqList faq={content.faq} />
              </section>
            ) : null}
            <RelatedGuides
              heading="Keep reading"
              links={[
                { href: "/professions/", label: "Professions guide: what professions are & how they differ from talents" },
                { href: "/loadouts/", label: "Loadouts: kits for every playstyle" },
                { href: "/", label: "The full HUNGER guide hub" },
                { href: "/beginners-guide/", label: "Beginner's guide: first login to first extraction" },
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
