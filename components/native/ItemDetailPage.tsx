import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { itemBySlug } from "@/lib/data/items";
import { REGIONS, containerShare } from "@/lib/data/game";
import { normalizeRoutePath } from "@/lib/site-config";
import type { NativeRouteProps } from "./registry";
import { StatusChip, formatDate } from "./SectionList";

export function ItemDetailPage({ route, config }: NativeRouteProps) {
  const slug = normalizeRoutePath(route.path).split("/").filter(Boolean)[1] ?? "";
  const item = itemBySlug(slug);
  if (!item) {
    return (
      <>
        <SiteHeader config={config} />
        <main id="main" className="article-page">
          <div className="container">
            <h1>Item not found</h1>
            <p className="lede">This entry moved or was withdrawn — the <a href="/items/">items list</a> has everything verified today.</p>
          </div>
        </main>
        <SiteFooter config={config} />
      </>
    );
  }
  const crafted = item.containers.length === 0;
  const related = item.related
    .map((relatedSlug) => itemBySlug(relatedSlug))
    .filter((relatedItem): relatedItem is NonNullable<typeof relatedItem> => Boolean(relatedItem));
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="article-page data-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/items/">Items</a> <span aria-hidden="true">/</span>{" "}
            <span aria-current="page">{item.name}</span>
          </nav>
          <header className="article-hero">
            <h1>{item.name} — stats, recipe &amp; where to find</h1>
            <p className="lede">{item.oneLiner}</p>
            <p className="row-meta">
              <StatusChip status={item.status} /> {item.category} · {item.rarity} · checked {formatDate(item.observedAt)} ·{" "}
              <a href={item.sourceUrl}>Source</a>
            </p>
          </header>
          <div className="article-body detail-grid">
            <section className="article-section" id="stats">
              <h2>Stats</h2>
              <dl className="stat-list">
                {item.stats.map((stat) => (
                  <div className="stat-row" key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="article-section" id="recipe">
              <h2>Recipe</h2>
              {item.recipe ? (
                <>
                  <p className="recipe-station">{item.recipe.station} · {item.recipe.skill}</p>
                  <ul className="recipe-inputs">
                    {item.recipe.inputs.map((input) => (
                      <li key={input.name}>
                        {input.qty}× {input.slug ? <a href={`/items/${input.slug}/`}>{input.name}</a> : input.name}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>Not crafted — it is found in the world, traded at the Chateau, or taken from a kill.</p>
              )}
            </section>
            <section className="article-section" id="where">
              <h2>Where to find it</h2>
              {crafted ? (
                <p>Crafted, not looted — container shares do not apply here. Come by it at a bench, a vendor or the source named above.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Region</th>
                        <th scope="col">Eligible containers</th>
                        <th scope="col">Share of region's containers</th>
                      </tr>
                    </thead>
                    <tbody>
                      {REGIONS.map((region) => {
                        const share = containerShare(region, item.containers);
                        return (
                          <tr key={region.id}>
                            <th scope="row">{region.name}</th>
                            <td>{share.count}</td>
                            <td>{share.pct}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className="table-note">
                    "Eligible" counts every container kind this item can appear in, region by region, from our November survey of the beta build.
                    A share is not a drop chance — the game publishes no rates, so this page will not pretend to know one.
                  </p>
                </div>
              )}
              <ul className="landmark-list">
                {item.landmarks.map((entry) => (
                  <li key={entry.map}>
                    <strong>{REGIONS.find((region) => region.id === entry.map)?.name ?? entry.map}:</strong> {entry.places.join(", ")}
                  </li>
                ))}
              </ul>
            </section>
            <section className="article-section" id="worth">
              <h2>Worth carrying?</h2>
              <p className="worth-verdict" data-verdict={item.worthIt.verdict}>
                <strong>{item.worthIt.verdict}.</strong> {item.worthIt.why}
              </p>
            </section>
            {related.length > 0 ? (
              <section className="article-section" id="related">
                <h2>Goes well with</h2>
                <ul className="related-list">
                  {related.map((rel) => (
                    <li key={rel.slug}><a href={`/items/${rel.slug}/`}>{rel.name}</a></li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
