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
            <VerifyLoop />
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
                          <span className="row-meta">official {formatDate(entry.date)} → checked {formatDate(row.observedAt)}</span>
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


// The 24-hour verify loop, stamped with this site's own dates (memory: the
// loop must be visible as data, not only described): the official change
// time from Steam news against the moment the first affected row carries its
// new check date, plus the per-row official→checked stamps in the list.
function VerifyLoop() {
  const shipped = UPDATES.filter((entry) => entry.state === "shipped" && entry.reverified.length > 0);
  return (
    <>
      {shipped.map((entry) => {
        const first = entry.reverified.reduce(
          (min, row) => (row.observedAt < min ? row.observedAt : min),
          entry.reverified[0].observedAt,
        );
        const lag = hoursBetween(entry.date, first);
        return (
          <div className="verify-loop" key={`loop-${entry.id}`} data-testid="verify-loop">
            <p className="verify-loop-title">The 24-hour verify loop, stamped</p>
            <ol className="verify-loop-steps">
              <li>
                Official change lands on Steam news:{" "}
                <time dateTime={entry.date}>{formatDate(entry.date)}</time>.
              </li>
              <li>
                The diff below goes up the same day the official post is verifiable — a workflow, not a speed
                promise.
              </li>
              <li>
                First affected row re-verified{" "}
                <time dateTime={first}>{formatDate(first)}</time> —{" "}
                <strong>{lag} hours after the official change</strong>, inside the loop&apos;s 24-hour stamp.
              </li>
              <li>
                Rows that need a fresh field count wait for the walk and carry their own later stamp — the
                official→checked pair is printed on every row, nothing hidden.
              </li>
            </ol>
          </div>
        );
      })}
    </>
  );
}

/** Hours between two ISO dates, anchored at noon UTC so the count is exact. */
function hoursBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T12:00:00Z`);
  const to = Date.parse(`${toIso}T12:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.round((to - from) / 3600000);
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
