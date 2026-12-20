import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { FaqList, SectionList, formatDate } from "./SectionList";
import { RelatedGuides } from "./RelatedGuides";
import { renderCopy } from "@/components/site/CopyText";

// Generic article shell for the prose-driven pages (beginner's guide,
// methodology, about). Data-tool pages (maps, items, talents, updates) have
// their own native components; they reuse SectionList for prose sections.
export function GuidesPage({ content, config, route }: NativeRouteProps) {
  const ctas = content.ctas ?? [];
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="article-page">
        <div className="container">
          <header className="article-hero">
            {content.eyebrow ? <p className="eyebrow">{content.eyebrow}</p> : null}
            <h1>{content.h1}</h1>
            {(route.path === "/hunger-good-funcorp/" || route.path === "/cheats/" || route.path === "/hunger-ps5/") && route.lastModified ? (
              <p className="table-note">
                Last updated <time dateTime={route.lastModified}>{formatDate(route.lastModified)}</time>
              </p>
            ) : null}
            {content.heroText ? <p className="lede">{renderCopy(content.heroText)}</p> : null}
            {content.lastCheckedAt ? (
              <p className="table-note">
                Last checked <time dateTime={content.lastCheckedAt}>{formatDate(content.lastCheckedAt)}</time>
              </p>
            ) : null}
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
          <div className="article-body">
            {route.path === "/hunger-good-funcorp/" ? (
              <section className="article-section" aria-label="Quick answers">
                <h2>Quick answers</h2>
                <dl className="faq-list">
                  <div className="faq-entry">
                    <dt>What is HUNGER?</dt>
                    <dd>
                      A first-person multiplayer extraction RPG (PvPvE): every run you drop in, scavenge and fight,
                      and only keep what you extract with. <a href="#what-is-hunger">The full answer</a>
                    </dd>
                  </div>
                  <div className="faq-entry">
                    <dt>Who makes it?</dt>
                    <dd>
                      Good Fun Corp, the independent studio behind HUNGER.
                      <a href="#who-is-good-fun-corp"> Who the studio is</a>
                    </dd>
                  </div>
                  <div className="faq-entry">
                    <dt>Where to play it?</dt>
                    <dd>
                      On a Windows PC through Steam — the Steam listing is the game's only store page.
                      <a href="#where-to-play"> How to get it</a>
                    </dd>
                  </div>
                  <div className="faq-entry">
                    <dt>How do you start as a new player?</dt>
                    <dd>
                      Take a cheap kit into your first run, extract early and bank everything, learn one map first.
                      <a href="#beginner-pointers"> The beginner pointers</a>
                    </dd>
                  </div>
                </dl>
              </section>
            ) : null}
            {route.path === "/hunger-good-funcorp/" && content.sections.length > 2 ? (
              <nav className="on-page-index" aria-label="On this page">
                <p className="on-page-index-title">On this page</p>
                <ul>
                  {content.sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`}>{s.title}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            {(() => {
              const at = content.sections.findIndex((s) => s.insertFaq);
              const split = at >= 0 && content.faq?.length;
              const shown = (list: typeof content.sections) =>
                list.filter((s) => !s.insertFaq);
              return (
                <>
                  <SectionList sections={shown(split ? content.sections.slice(0, at) : content.sections)} />
                  {content.faq?.length ? (
                    <section className="article-section" id="faq">
                      <h2>{content.faqTitle ?? "Questions readers ask"}</h2>
                      <FaqList faq={content.faq} />
                    </section>
                  ) : null}
                  {split ? <SectionList sections={shown(content.sections.slice(at + 1))} /> : null}
                </>
              );
            })()}
            {route.path === "/beginners-guide/" ? (
              <RelatedGuides
                links={[
                  { href: "/loadouts/", label: "Loadouts: kits for every playstyle" },
                  { href: "/talents/", label: "Talent list and tier gates" },
                  { href: "/professions/", label: "Professions guide: every role, pick and unlock" },
                  { href: "/maps/", label: "Maps: loot, keys and extraction points" },
                  { href: "/glossary/", label: "Glossary: every term in plain words" },
                  { href: "/hunger-good-funcorp/", label: "Good Fun Corp: the HUNGER developer and its official channels" },
                  { href: "/hunger-ps5/", label: "Will HUNGER be on PS5? Platform status" },
                ]}
              />
            ) : null}
            {route.path === "/loadouts/" ? (
              <RelatedGuides
                links={[
                  { href: "/items/", label: "Items & weapons compendium" },
                  { href: "/talents/", label: "Talent list and tier gates" },
                  { href: "/professions/", label: "Professions guide: every role, pick and unlock" },
                  { href: "/maps/", label: "Maps: loot, keys and extraction points" },
                  { href: "/beginners-guide/", label: "Beginner's guide: first login to first extraction" },
                ]}
              />
            ) : null}
            {route.path === "/quests/" ? (
              <RelatedGuides
                links={[
                  { href: "/beginners-guide/", label: "Beginner's guide: first login to first extraction" },
                  { href: "/maps/", label: "Maps: loot, keys and extraction points" },
                  { href: "/items/", label: "Items & weapons compendium" },
                  { href: "/loadouts/", label: "Loadouts: kits for every playstyle" },
                ]}
              />
            ) : null}
            {route.path === "/professions/" ? (
              <RelatedGuides
                links={[
                  { href: "/talents/", label: "Talent list and tier gates" },
                  { href: "/items/", label: "Items & weapons compendium" },
                  { href: "/loadouts/", label: "Loadouts: kits for every playstyle" },
                  { href: "/beginners-guide/", label: "Beginner's guide: first login to first extraction" },
                ]}
              />
            ) : null}
            {route.path === "/hunger-ps5/" ? (
              <RelatedGuides
                links={[
                  { href: "/beginners-guide/", label: "Beginner's guide: first login to first extraction" },
                  { href: "/updates/", label: "Updates & patch notes: every verified change, dated" },
                ]}
              />
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

