import type { ReactNode } from "react";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ITEMS, itemBySlug, itemLinkSetFor, type Item } from "@/lib/data/items";
import { REGIONS, containerShare, STEAM_PAGE } from "@/lib/data/game";
import { normalizeRoutePath } from "@/lib/site-config";
import type { NativeRouteProps } from "./registry";
import { SectionList, StatusChip, formatDate } from "./SectionList";
import { renderCopy } from "@/components/site/CopyText";

/** Blocks the item's own sections can pull in from the compendium. */
function itemBlock(item: Item, kind: "stats" | "recipe" | "where" | "sources"): ReactNode {
  if (kind === "stats") {
    return (
      <dl className="stat-list">
        {(item.stats ?? []).map((stat) => (
          <div className="stat-row" key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (kind === "recipe") {
    if (!item.recipe) return <p>Not crafted — it is found in the world, traded at the Chateau, or taken from a kill.</p>;
    return (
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
    );
  }
  if (kind === "where") {
    if (!item.containers?.length) {
      return <p>Crafted, not looted — container shares do not apply here. Come by it at a bench named above.</p>;
    }
    return (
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
              const share = containerShare(region, item.containers ?? []);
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
        <ul className="landmark-list">
          {(item.landmarks ?? []).map((entry) => (
            <li key={entry.map}>
              <strong>{REGIONS.find((region) => region.id === entry.map)?.name ?? entry.map}:</strong> {entry.places.join(", ")}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Fact on this page</th>
            <th scope="col">Source</th>
            <th scope="col">Last checked</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Stats, recipe, where it is found</th>
            <td>
              <a href={item.sourceUrl} rel="nofollow noopener" target="_blank">
                HUNGER on Steam
              </a>
            </td>
            <td>{formatDate(item.observedAt)}</td>
          </tr>
          <tr>
            <th scope="row">{item.status === "unconfirmed" ? "Endgame figures" : "Status"}</th>
            <td>{item.status === "unconfirmed" ? "Unconfirmed until re-verified" : "Verified in the beta build"}</td>
            <td>{formatDate(item.observedAt)}</td>
          </tr>
        </tbody>
      </table>
      <p className="table-note">
        Item pages last checked {formatDate(item.observedAt)}.
      </p>
    </div>
  );
}

const COMPARISON = "/items/#explorer";

function compareLine(names: string[]) {
  return (
    <p>
      Compare it side by side with {names.map((n, i) => (i > 0 ? ", " : "") + n)} in the{" "}
      <a href={COMPARISON}>item comparison table</a>, filter by weapon family, then open any other item page from there.
    </p>
  );
}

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
  const related = (item.related ?? [])
    .map((relatedSlug) => itemBySlug(relatedSlug))
    .filter((relatedItem): relatedItem is NonNullable<typeof relatedItem> => Boolean(relatedItem));
  const relatedNames = related.map((rel) => rel.name);
  const relatedSlugs = new Set(related.map((rel) => rel.slug));
  // Exclude the "Goes well with" slugs only when that section actually renders
  // (the fallback layout); section-based pages never render it, so their full
  // link set must come from #related-gear.
  const crossLinks = itemLinkSetFor(item.slug).filter((rel) => (item.sections ? true : !relatedSlugs.has(rel.slug)));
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
            <h1>{item.title ?? `${item.name} — stats, recipe & where to find`}</h1>
            <p className="lede">{item.oneLiner}</p>
            <p className="row-meta">
              <StatusChip status={item.status} /> {item.category} · {item.rarity} · checked {formatDate(item.observedAt)} ·{" "}
              <a href={item.sourceUrl}>Source</a>
            </p>
          </header>
          {item.sections ? (
            <div className="article-body">
              {item.sections.map((section, index) => (
                <SectionList
                  key={section.id ?? index}
                  sections={[section]}
                  after={{ [section.id ?? ""]: section.extra ? itemBlock(item, section.extra) : section.id === "when-to-switch" ? compareLine(relatedNames) : undefined }}
                />
              ))}
            </div>
          ) : (            <div className="article-body detail-grid">
              <section className="article-section" id="stats">
                <h2>Stats</h2>
                {itemBlock(item, "stats")}
              </section>
              <section className="article-section" id="recipe">
                <h2>Recipe</h2>
                {itemBlock(item, "recipe")}
              </section>
              <section className="article-section" id="where">
                <h2>Where to find it</h2>
                {itemBlock(item, "where")}
              </section>
              <section className="article-section" id="worth">
                <h2>Worth carrying?</h2>
                <p className="worth-verdict" data-verdict={item.worthIt.verdict}>
                  <strong>{item.worthIt.verdict}.</strong> {item.worthIt.why}
                </p>
                {item.overviewNote ? <p className="worth-note">{renderCopy(item.overviewNote)}</p> : null}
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
          )}
          <section className="article-section" id="related-gear" aria-labelledby="related-gear-h">
            <h2 id="related-gear-h">Related gear pages</h2>
            <ul className="related-list">
              {crossLinks.map((rel) => (
                <li key={rel.slug}>
                  <a href={`/items/${rel.slug}/`}>{rel.name}</a>
                  <span className="related-cat"> — {rel.category}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter config={config} />
      {ITEMS.length === 0 ? null : null}
    </>
  );
}
