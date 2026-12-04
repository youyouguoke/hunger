// Route "/cookies/": the cookie policy. Same reading-column document shape as
// the other policy pages; the copy states the site measures visits through
// Google Tag Manager and lists the cookies that measurement sets.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { uiStringsFor } from "@/lib/ui-strings";
import { renderCopy } from "@/components/site/CopyText";
import type { NativeRouteProps } from "./registry.tsx";

type LegalSection = {
  id: string;
  title: string;
  body: string;
  items?: Array<{ title: string; body: string }>;
};
type LegalContent = {
  h1: string;
  heroText: string;
  sections: LegalSection[];
  schema?: { dateModified?: string };
};

function docDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function CookiesPage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  const doc = content as unknown as LegalContent;
  const updated = doc.schema?.dateModified;

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="container">
          <article className="doc">
            <h1>{doc.h1}</h1>
            {updated ? (
              <p className="doc-meta">{strings.doc.updatedTemplate.replace("{date}", docDate(updated))}</p>
            ) : null}
            <p className="doc-lede">{renderCopy(doc.heroText)}</p>
            {doc.sections.map((section) => (
              <section key={section.id} id={section.id} className="doc-section" aria-labelledby={`doc-${section.id}`}>
                <h2 id={`doc-${section.id}`}>{section.title}</h2>
                <p>{renderCopy(section.body)}</p>
                {(section.items ?? []).map((item) => (
                  <div className="doc-item" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{renderCopy(item.body)}</p>
                  </div>
                ))}
              </section>
            ))}
            <p className="doc-end">
              <a href="/#live-data">{strings.doc.backToGuide}</a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
      <PageViewTracker />
    </>
  );
}
