import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { FaqList, SectionList, VerdictCounts } from "./SectionList";
import { ItemsSearch } from "./ItemsSearch";
import { RelatedGuides } from "./RelatedGuides";
import { WeaponFamiliesTable, WeaponStatsTable } from "./WeaponTables";

// Sections whose tables are built from the item compendium rather than typed
// into the copy; rendered right after that section's own text.
const DATA_TABLES: Record<string, React.JSX.Element> = {
  "weapon-families": <WeaponFamiliesTable />,
  "stat-comparison": <WeaponStatsTable />,
};

export function ItemsPage({ content, config }: NativeRouteProps) {
  const ctas = content.ctas ?? [];
  const sections = content.sections ?? [];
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
          <section className="article-section" id="explorer">
            <h2>Browse the full compendium</h2>
            <ItemsSearch />
          </section>
          <div className="article-body">
            <SectionList sections={sections} after={DATA_TABLES} asides={{ verdicts: <VerdictCounts /> }} />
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
                { href: "/professions/", label: "Professions guide: what professions are & how they differ from talents" },
                { href: "/glossary/", label: "Glossary: every term in plain words" },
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
