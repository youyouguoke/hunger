import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { NativeBannerSlot, readAdsConfig } from "@/components/site/AdSlots";
import type { NativeRouteProps } from "./registry";
import { CURRENT_MISSIVE, EAC_FALLBACK, UPDATES, UPCOMING } from "@/lib/data/updates";
import { UpdatesLog } from "./UpdatesLog";
import { FaqList, SectionList } from "./SectionList";
import { RelatedGuides } from "./RelatedGuides";

// /updates/ — the update log the home card promises (blocking finding B1):
// what each shipped missive changed, what we re-verified afterwards and when,
// the anti-cheat status kept current against the live build, and the next
// dated milestone. Only real dates (open beta November 27–29, Early Access
// December 3) — no countdown, nothing invented. The returning-player delta —
// which entries moved since a visitor's last call — lives in UpdatesLog.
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
            <time dateTime={CURRENT_MISSIVE.iso}>{CURRENT_MISSIVE.date}</time>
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
          <section className="article-section" id="patch-notes-index" aria-label="Patch notes index">
            <h2>HUNGER patch notes, version by version</h2>
            <p>
              Every patch and update this page records, in date order. Each link jumps to the entry&apos;s diff, the
              rows re-verified afterwards and its sources.
            </p>
            <ol className="section-items">
              {UPDATES.map((entry) => (
                <li key={entry.id}>
                  <a href={`#${entry.id}`}>{entry.name}</a> — {entry.state === "shipped" ? "shipped" : "upcoming"}{" "}
                  <time dateTime={entry.date}>{formatDay(entry.date)}</time>
                </li>
              ))}
            </ol>
          </section>
          <section className="article-section" aria-label="Update log">
            <UpdatesLog updates={UPDATES} eacFallback={EAC_FALLBACK} />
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
            <RelatedGuides
              links={[
                { href: "/hunger-ps5/", label: "Will HUNGER be on PS5? Platform status" },
              ]}
            />
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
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
