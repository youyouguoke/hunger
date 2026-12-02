import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { NativeBannerSlot, readAdsConfig } from "@/components/site/AdSlots";
import type { NativeRouteProps } from "./registry";
import { CURRENT_MISSIVE, EAC_FALLBACK, UPDATES, UPCOMING } from "@/lib/data/updates";
import { EacStatus } from "./EacStatus";
import { FaqList, SectionList, formatDate } from "./SectionList";

// /updates/ — the update log the home card promises (blocking finding B1):
// what each shipped missive changed, what we re-verified afterwards and when,
// the anti-cheat status kept current against the live build, and the next
// dated milestone. Only real dates (open beta November 21, Early Access
// December 3) — no countdown, nothing invented.
export function UpdatesPage({ content, config }: NativeRouteProps) {
  const ads = readAdsConfig(config);
  const ctas = content.ctas ?? [];
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="article-page data-page">
        <div className="container">
          <p className="update-banner">
            <strong>{CURRENT_MISSIVE.name}</strong>
            <span className="banner-line">{CURRENT_MISSIVE.line}</span>
            <time dateTime="2026-11-21">{CURRENT_MISSIVE.date}</time>
            <span className="banner-next">Next: {UPCOMING.name} · {UPCOMING.date}</span>
          </p>
          <header className="article-hero">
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
          <section className="article-section" aria-label="Update log">
            <EacStatus fallback={EAC_FALLBACK} />
            {UPDATES.map((entry) => (
              <article key={entry.id} className="update-entry" id={entry.id}>
                <h2>{entry.name}</h2>
                <p className="update-meta">
                  {entry.state === "shipped" ? "Shipped" : "Upcoming"} ·{" "}
                  <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                </p>
                <p>{entry.summary}</p>
                {entry.changes.length > 0 ? (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th scope="col">What moved</th>
                          <th scope="col">Before</th>
                          <th scope="col">Now</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.changes.map((change) => (
                          <tr key={change.subject}>
                            <td>{change.subject}</td>
                            <td>{change.before}</td>
                            <td>{change.after}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {entry.reverified.length > 0 ? (
                  <>
                    <h3>What we re-verified afterwards</h3>
                    <ul className="reverify-list">
                      {entry.reverified.map((row) => (
                        <li key={row.what}>
                          <a href={row.route}>{row.route === "/" ? "Home fact ledger" : row.route}</a> — {row.what}
                          <span className="row-meta">checked {formatDate(row.observedAt)}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <p className="row-meta update-sources">
                  Sources:{" "}
                  {entry.sources.map((source, index) => (
                    <span key={source.url}>
                      <a href={source.url}>{source.label}</a>
                      {index < entry.sources.length - 1 ? " · " : ""}
                    </span>
                  ))}
                </p>
              </article>
            ))}
            <NativeBannerSlot ads={ads} placement="updates-bottom" />
          </section>
          <div className="article-body">
            <SectionList sections={content.sections} />
            {content.faq?.length ? (
              <section className="article-section" id="faq">
                <h2>Questions readers ask</h2>
                <FaqList faq={content.faq} />
              </section>
            ) : null}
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
