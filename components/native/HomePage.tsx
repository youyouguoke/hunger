// Route "/": the guide's home. The first screen is the approved comp ported:
// the hero with the official capsule plate, and directly below it, past nothing
// else, the verified-facts ledger (the dataset-query tool). Below the tool the sections
// render by mapping content.home.json's array in order (the Studio reorders
// them there): quick answers, then the captures strip, the coverage tiles,
// the beginner steps beside the sticky verify column, the FAQ, and the
// closing band whose single action returns to the ledger.

import { Fragment, type ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { ReturnPath } from "@/components/site/ReturnPath";
import { uiStringsFor } from "@/lib/ui-strings";
import { LedgerQuery, type LedgerDataset, type LedgerRow } from "./LedgerQuery";
import type { NativeRouteProps } from "./registry";
import { Section } from "@/components/Layout";
import { ConclusionThenPoints } from "./SectionList";
import { renderCopy } from "@/components/site/CopyText";

type Cta = { label: string; href: string; primary?: boolean };
type Media = { src: string; alt: string; credit?: string; sourceUrl?: string };
type HomeSection = {
  id: string;
  ctaLabel?: string;
  title: string;
  body?: string;
  items?: Array<{ title: string; body: string; href?: string; image?: Media }>;
  steps?: Array<{ title: string; body: string; image?: Media }>;
  table?: {
    columns: string[];
    rows: LedgerRow[];
    lastCheckedAt: string;
    pageSize?: number;
    searchColumns?: string[];
    statusFilter?: boolean;
    tableFootnote?: string;
  };
};
type HomeContent = {
  h1: string;
  heroText: string;
  ctas: Cta[];
  sections: HomeSection[];
  faq: Array<{ question: string; answer: string }>;
  hero: Media;
};

const galleryTiles: Array<{ src: string; alt: string; caption: string; credit?: string; creditHref?: string }> = [
  {
    src: "/images/official/steam-screenshot-1.jpg",
    alt: "HUNGER screenshot: a first-person view of a camp market, an armoured knight with a flintlock beside a townsfolk trader",
    caption: "Trading at a camp market, an armoured expeditioner watching",
    credit: "GOOD FUN CORP via Steam",
    creditHref: "https://store.steampowered.com/app/1752080/HUNGER/",
  },
  {
    src: "/images/official/steam-screenshot-2.jpg",
    alt: "HUNGER screenshot: an expedition camp among pine trees, a mace held ready",
    caption: "A pinewood expedition camp, mace at hand",
    credit: "GOOD FUN CORP via Steam",
    creditHref: "https://store.steampowered.com/app/1752080/HUNGER/",
  },
  {
    src: "/images/official/steam-screenshot-3.jpg",
    alt: "HUNGER screenshot: an ornate engraved flintlock raised in a dim, tapestried interior",
    caption: "An engraved flintlock raised in a dim hall",
    credit: "GOOD FUN CORP via Steam",
    creditHref: "https://store.steampowered.com/app/1752080/HUNGER/",
  },
  {
    src: "/images/gallery/period-map.png",
    alt: "An antique engraved map of early-nineteenth-century Europe",
    caption: "A period map of the kind the game's world is drawn from — atmosphere, not game footage.",
  },
  {
    src: "/images/gallery/period-engraving.png",
    alt: "A period engraving of early-nineteenth-century soldiers",
    caption: "A period engraving from the era that HUNGER's Europe echoes — atmosphere, not game footage.",
  },
  {
    src: "/images/gallery/period-candlelight.png",
    alt: "A candlelit writing desk with a quill and an open ledger",
    caption: "A candlelit writing desk with a quill and an open ledger — atmosphere, not game footage.",
  },
];

const rowMedia: Record<string, { src: string; alt: string }> = {
  "party-sizes": {
    src: "/images/official/steam-screenshot-4.jpg",
    alt: "Official HUNGER screenshot: a squad of four moving together",
  },
};

function SectionLede({ text }: { text: string }) {
  const paragraphs = text.split(/\s{2,}/).filter(Boolean);
  return (
    <div className="section-lede">
      {paragraphs.map((part, index) => (
        <p key={index} className={/^(Source|Fuente|Quelle)\s*:/.test(part) ? "section-source" : undefined}>
          {renderCopy(part)}
        </p>
      ))}
    </div>
  );
}

export function HomePage({ route, content, config }: NativeRouteProps) {
  const home = content as unknown as HomeContent;
  const strings = uiStringsFor(config.language);
  const sections = home.sections;
  const liveData = sections.find((section) => section.id === "live-data");
  const closing = sections.find((section) => section.id === "closing");
  // The approved comp pins the verified-facts ledger directly under the hero
  // (the tool is the first screen); every other section keeps the copy's
  // array order, and the closing band stays last.
  const flow = sections.filter((section) => section.id !== "closing" && section.id !== "live-data");
  // The five coverage sections share one anchor (#coverage) between
  // first-five and how-we-verify; every other section stays outside it.
  const COVER_SECTION_IDS = ["weapons", "talents-loadouts", "maps-guide", "updates-log", "guides"];
  const coverStart = flow.findIndex((section) => COVER_SECTION_IDS.includes(section.id));
  const coverEnd = coverStart + COVER_SECTION_IDS.length;

  const hero = (
    <section className="hero" id="top">
      <img className="bgimg" src="/images/official/steam-background.jpg" alt="" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1>{home.h1}</h1>
        </div>
      </div>
    </section>
  );

  // HeroTool order: the tool sits directly under the one-line headline; the
  // lead, the calls to action and the official plate follow it, nothing cut.
  const intro = (
    <section className="section" id="intro" aria-label={strings.introLabel}>
      <div className="container intro-row">
        <div className="intro-copy">
          <p className="lede">{renderCopy(home.heroText)}</p>
          <div className="cta-row">
            {home.ctas.map((cta) => (
              <a key={cta.href} className={cta.primary ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>
                {cta.label}
              </a>
            ))}
          </div>
        </div>
        <figure className="plate">
          <img src={home.hero.src} alt={home.hero.alt} width={1200} height={675} />
          <figcaption>
            {home.hero.sourceUrl ? (
              <a href={home.hero.sourceUrl} target="_blank" rel="noopener noreferrer">
                {home.hero.credit}
              </a>
            ) : (
              home.hero.credit
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );

  const firstCredited = galleryTiles.findIndex((tile) => Boolean(tile.credit));
  const gallery = (
    <section className="section gallery-band" id="gallery" aria-labelledby="heading-gallery">
      <div className="container">
        <h2 id="heading-gallery">{strings.galleryTitle}</h2>
        <p className="section-lede">{strings.galleryLede}</p>
        <div className="gallery-grid">
          {galleryTiles.map((tile, tileIndex) => (
            <figure className="tile" key={tile.src}>
              <img src={tile.src} alt={tile.alt} width="640" height="360" loading="lazy" />
              <figcaption>
                {tile.caption}
              {/* The credit is said once per band, on the first Steam capture. */}
              {(tileIndex === firstCredited ? tile.credit : null) ? (
                  <>
                    {" "}
                    <a href={tile.creditHref} target="_blank" rel="noopener noreferrer">
                      {tile.credit}
                    </a>
                  </>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );

  const faq = (
    <section className="section" id="faq" aria-labelledby="heading-faq">
      <div className="container">
        <div className="faq-col">
          <h2 id="heading-faq">{strings.faqTitle}</h2>
          {home.faq.map((item) => (
            <div className="faq-item" key={item.question}>
              <h3>{item.question}</h3>
              <p>{renderCopy(item.answer)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  const closingBand = closing ? (
    <section className="closing" id="closing" aria-labelledby="heading-closing">
      <div className="container closing-inner">
        <div className="closing-copy">
          <h2 id="heading-closing">{renderCopy(closing.title)}</h2>
          <p>{renderCopy(closing.body ?? "")}</p>
        </div>
        <a className="btn btn-invert" href="#live-data">
          {closing.ctaLabel ?? "Browse the guide index"}
        </a>
      </div>
    </section>
  ) : null;

  const renderSection = (section: HomeSection, index: number): ReactNode => {
    const previous = flow[index - 1];
    switch (section.id) {
      case "live-data":
        return (
          <section className="section facts" id="live-data" key={section.id} aria-labelledby="heading-live-data">
            <div className="container">
              <h2 id="heading-live-data">{section.title}</h2>
              <LedgerQuery
                dataset={{
                  columns: section.table?.columns ?? [],
                  rows: section.table?.rows ?? [],
                  lastCheckedAt: section.table?.lastCheckedAt ?? "",
                }}
                rowMedia={rowMedia}
                strings={strings.ledger}
                toolTitle={section.title}
              />
              {section.body ? <SectionLede text={section.body} /> : null}
              {section.table?.tableFootnote ? (
                <p className="toolfoot">{renderCopy(section.table.tableFootnote)}</p>
              ) : null}
            </div>
          </section>
        );
      case "quick-answer":
        return (
          <Fragment key={section.id}>
            <section className="section" id="quick-answer" aria-labelledby="heading-quick">
              <div className="container">
                <h2 id="heading-quick">{section.title}</h2>
                {section.body ? <SectionLede text={section.body} /> : null}
                <div className="quick-grid">
                  {(section.items ?? []).map((item) => (
                    <div className="quick-card" key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{renderCopy(item.body)}</p>
                      {item.image ? (
                        <img
                          className="quick-thumb"
                          src={item.image.src}
                          alt={item.image.alt}
                          width={160}
                          height={90}
                          loading="lazy"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {gallery}
          </Fragment>
        );
      case "first-five":
        return (
          <section className="section" id="first-five" key={section.id} aria-labelledby="heading-first-five">
            <div className="container">
              <h2 id="heading-first-five">{section.title}</h2>
              {section.body ? <SectionLede text={section.body} /> : null}
              <div className="table-wrap ss-scroll" tabIndex={0} role="region" aria-label={section.title}>
                <table className="data-table scan-table first-five-steps">
                  <thead>
                    <tr>
                      <th scope="col">Step</th>
                      <th scope="col">What to do</th>
                      <th scope="col">The detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(section.items ?? []).map((item, stepIndex) => (
                      <tr key={item.title}>
                        <td className="step-n">{stepIndex + 1}</td>
                        <th scope="row">{item.title}</th>
                        <td>{renderCopy(item.body)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );
      case "weapons":
      case "talents-loadouts":
      case "maps-guide":
      case "updates-log":
      case "guides":
        // A one-row table under a full-width heading leaves the right of the
        // screen empty at 1440: compose the short sections from the layout
        // kit's Section, the page's coverage index beside the prose and table.
        if ((section.items ?? []).length <= 2) {
          const neighbours = flow.filter((other) => other.id !== section.id && COVER_SECTION_IDS.includes(other.id));
          const siblings = neighbours
            .map((other) => (other.items ?? []).find((item) => item.href) ?? { href: `#${other.id}`, title: other.title })
            .filter((item) => Boolean(item.title));
          return (
            <Section id={section.id} title={section.title}
              aside={siblings.length ? (
                <nav aria-label="Also in this guide">
                  <h3>Also in this guide</h3>
                  <ul>
                    {siblings.map((item) => (
                      <li key={item.href}><a href={item.href}>{item.title}</a></li>
                    ))}
                  </ul>
                </nav>
              ) : null}>
              {section.body ? <SectionLede text={section.body} /> : null}
              <div className="table-wrap ss-scroll" tabIndex={0} role="region" aria-label={section.title}>
                <table className="data-table scan-table">
                  <thead>
                    <tr>
                      <th scope="col">Page</th>
                      <th scope="col">What it gives you</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(section.items ?? []).map((item) => (
                      <tr key={item.title}>
                        <th scope="row">{item.href ? <a href={item.href}>{item.title}</a> : item.title}</th>
                        <td>{renderCopy(item.body)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          );
        }
        return (
          <section className="section" id={section.id} key={section.id} aria-labelledby={`heading-${section.id}`}>
            <div className="container">
              <h2 id={`heading-${section.id}`}>{section.title}</h2>
              {section.body ? <SectionLede text={section.body} /> : null}
              <div className="table-wrap ss-scroll" tabIndex={0} role="region" aria-label={section.title}>
                <table className="data-table scan-table">
                  <thead>
                    <tr>
                      <th scope="col">Page</th>
                      <th scope="col">What it gives you</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(section.items ?? []).map((item) => (
                      <tr key={item.title}>
                        <th scope="row">{item.href ? <a href={item.href}>{item.title}</a> : item.title}</th>
                        <td>{renderCopy(item.body)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );
      case "how-we-verify": {
        // The tips always sit beside the verify column, whatever the copy's
        // array order (a slice boundary must not leave this column empty).
        const tips = flow.find((candidate) => candidate.id === "beginner-tips") ?? null;
        return (
          // The layout kit's Section: the tips beside the verify column on one grid, the
          // same aside line as the sections above.
          <Section id="beginner-tips" title={tips?.title} className="tips-row"
            aside={
              <div className="verify-col" id="how-we-verify">
                <h3 id="heading-verify">{section.title}</h3>
                <ul className="verify-list">
                  {(section.items ?? []).map((item) => (
                    <li key={item.title}>
                      <h4>{item.title}</h4>
                      <ConclusionThenPoints body={item.body} className="verify-item" />
                    </li>
                  ))}
                </ul>
                {section.body ? <p className="more-link">{renderCopy(section.body)}</p> : null}
              </div>
            }>
            <div className="tips-col">
                {tips ? (
                  <>
                    {tips.body ? <SectionLede text={tips.body} /> : null}
                    <div className="steps">
                      {(tips.steps ?? []).map((step, stepIndex) => (
                        <div className="step" key={step.title}>
                          <span className="n" aria-hidden="true">
                            {stepIndex + 1}
                          </span>
                          <div className="step-body">
                            <h3>{step.title}</h3>
                            <p>{renderCopy(step.body)}</p>
                            {step.image ? (
                              <figure className="step-fig">
                                <img src={step.image.src} alt={step.image.alt} width={320} height={180} loading="lazy" />
                                <figcaption>
                                  {step.image.sourceUrl ? (
                                    <a href={step.image.sourceUrl} target="_blank" rel="noopener noreferrer">
                                      {step.image.credit}
                                    </a>
                                  ) : (
                                    step.image.credit
                                  )}
                                </figcaption>
                              </figure>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}
            </div>
          </Section>
        );
      }
      case "beginner-tips":
        // Rendered beside how-we-verify above; a standalone render only if the
        // Studio ever moves it away from that neighbour.
        if (sections.some((candidate) => candidate.id === "how-we-verify")) return null;
        return (
          <section className="section" key={section.id} aria-labelledby="heading-tips">
            <div className="container">
              <h2 id="heading-tips">{section.title}</h2>
              {section.body ? <SectionLede text={section.body} /> : null}
              <div className="steps">
                {(section.steps ?? []).map((step, stepIndex) => (
                  <div className="step" key={step.title}>
                    <span className="n" aria-hidden="true">
                      {stepIndex + 1}
                    </span>
                    <div className="step-body">
                      <h3>{step.title}</h3>
                      <p>{renderCopy(step.body)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      default:
        return (
          <section className="section" id={section.id} key={section.id} aria-labelledby={`heading-${section.id}`}>
            <div className="container">
              <h2 id={`heading-${section.id}`}>{section.title}</h2>
              {section.body ? <SectionLede text={section.body} /> : null}
            </div>
          </section>
        );
    }
  };

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        {hero}
        <ReturnPath
          fallbackTool={{ id: "live-data", label: liveData?.title ?? strings.ledger.searchLabel, href: "#live-data" }}
          strings={strings.returnPath}
        />
        {liveData ? renderSection(liveData, -1) : null}
        {intro}
        {flow.slice(0, coverStart).map(renderSection)}
        {/* One anchor for the coverage band, so a link to #coverage lands on
            the first tile section. */}
        <div id="coverage">{flow.slice(coverStart, coverEnd).map(renderSection)}</div>
        {flow.slice(coverEnd).map(renderSection)}
        {/* Questions come last, after the sections that back them. */}
        {faq}
        {closingBand}
      </main>
      <SiteFooter config={config} />
      <PageViewTracker />
    </>
  );
}
