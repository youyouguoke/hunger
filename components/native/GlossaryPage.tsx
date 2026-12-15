import type { ReactNode } from "react";

import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { FaqList } from "./SectionList";
import { RelatedGuides } from "./RelatedGuides";
import type { PageSection } from "@/lib/content";

// The glossary directory (content/glossary.json). Same shell, type, palette
// and section styles as /beginners-guide/ — only the words differ. The copy
// promises that each entry links to the page covering the term in depth and
// that a reader can jump straight to a letter, so the renderer turns those
// plain phrases into in-site links at render time and puts a jump row over
// the letter groups; the copy agent's words themselves are never rewritten.

const phraseHrefs: Array<[string, string]> = [
  ["the updates entry", "/updates/"],
  ["the updates page", "/updates/"],
  ["the beginner's guide", "/beginners-guide/"],
  ["the items page", "/items/"],
  ["the items list", "/items/"],
  ["the maps page", "/maps/"],
  ["the talents page", "/talents/"],
  ["the contact page", "/contact/"],
];

const phrasePattern = new RegExp(
  `(${phraseHrefs.map(([phrase]) => phrase).join("|")})`,
  "gi",
);

function linkPhrases(chunk: string, base: number): ReactNode[] {
  if (!chunk) return [];
  return chunk.split(phrasePattern).map((part, i) => {
    const hit = phraseHrefs.find(([phrase]) => phrase.toLowerCase() === part.toLowerCase());
    if (!hit) return part;
    return (
      <a key={`${base}-${i}`} href={hit[1]} data-prose-link="">
        {part}
      </a>
    );
  });
}

function renderCopy(value: string): ReactNode[] {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  const nodes: ReactNode[] = [];
  chunks.forEach((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) {
      nodes.push(<strong key={index}>{bold[1]}</strong>);
      return;
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (link) {
      const href = link[2];
      nodes.push(
        href.startsWith("https://") ? (
          <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">
            {link[1]}
          </a>
        ) : (
          <a key={index} href={href} data-prose-link="">
            {link[1]}
          </a>
        ),
      );
      return;
    }
    nodes.push(...linkPhrases(chunk, index));
  });
  return nodes;
}

function Paragraphs({ body }: { body: string }) {
  return (
    <>
      {body.split("\n\n").map((p, i) => (
        <p key={i}>{renderCopy(p)}</p>
      ))}
    </>
  );
}

function GlossarySection({ section }: { section: PageSection }) {
  return (
    <section className="article-section" id={section.id || undefined}>
      <h2>{section.title}</h2>
      {section.body ? <Paragraphs body={section.body} /> : null}
      {section.items?.length ? (
        <ul className="section-items">
          {section.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{renderCopy(item.body)}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function GlossaryPage({ content, config }: NativeRouteProps) {
  const ctas = content.ctas ?? [];
  const sections = content.sections ?? [];
  const letterGroups = sections.filter((section) => section.items?.length);
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="article-page">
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
          <div className="article-body">
            {letterGroups.length > 0 ? (
              <nav className="glossary-jump" aria-label="Jump to a letter group">
                {letterGroups.map((section) => (
                  <a key={section.id ?? section.title} href={`#${section.id ?? ""}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
            ) : null}
            {sections.map((section) => (
              <GlossarySection key={section.id ?? section.title} section={section} />
            ))}
            {content.faq?.length ? (
              <section className="article-section" id="faq">
                <h2>Questions readers ask</h2>
                <FaqList faq={content.faq} />
              </section>
            ) : null}
            <RelatedGuides
              links={[
                { href: "/beginners-guide/", label: "Beginner's guide: start, loot and extract" },
                { href: "/items/", label: "Items and weapons: stats, recipes, verdicts" },
                { href: "/maps/", label: "Maps: loot, keys and extraction points" },
                { href: "/talents/", label: "Talents: effects and tier gates" },
                { href: "/updates/", label: "Updates and patch notes, dated" },
                { href: "/hunger-good-funcorp/", label: "Good Fun Corp: the HUNGER developer and its official channels" },
              ]}
            />
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
