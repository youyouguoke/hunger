// Route "/contact/": the guide's contact page. The form is the page's reason
// and sits where the eye lands, beside the what-to-write guidance; what the
// guide cannot help with follows below. The form posts to the site's own
// Worker (data-shipsite-contact) and stores in D1.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { uiStringsFor } from "@/lib/ui-strings";
import { ContactForm } from "./ContactForm";
import { renderCopy } from "@/components/site/CopyText";
import type { NativeRouteProps } from "./registry";

type Media = { src: string; alt: string };
type ContactSection = {
  id: string;
  title: string;
  body?: string;
  items?: Array<{ title: string; body: string }>;
};
type ContactContent = {
  h1: string;
  heroText: string;
  sections: ContactSection[];
};

const writingNote: Media = {
  src: "/images/contact/writing-note.png",
  alt: "A hand holding a pen over a sheet of paper, ready to write a note",
};

export function ContactPage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language);
  const doc = content as unknown as ContactContent;
  const whatToWrite = doc.sections.find((section) => section.id === "what-to-write");
  const cannotHelp = doc.sections.find((section) => section.id === "what-we-cannot-help");

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="container">
          <div className="page-head">
            <h1>{doc.h1}</h1>
            <p className="lede">{renderCopy(doc.heroText)}</p>
            {config.contactEmail ? (
              <p className="contact-email">
                Prefer email? <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>
              </p>
            ) : null}
          </div>

          <div className="contact-grid">
            <div className="form-col">
              <ContactForm strings={strings.contact} />
            </div>
            <aside className="aside-col" id="what-to-write" aria-labelledby="heading-write">
              <h2 id="heading-write">{whatToWrite?.title}</h2>
              <ul className="aside-list">
                {(whatToWrite?.items ?? []).map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{renderCopy(item.body)}</p>
                  </li>
                ))}
              </ul>
              <figure className="aside-fig">
                <img src={writingNote.src} alt={writingNote.alt} width={160} height={160} loading="lazy" />
              </figure>
            </aside>
          </div>

          {cannotHelp ? (
            <section className="section" id="what-we-cannot-help" aria-labelledby="heading-cannot">
              <div className="container-narrow">
                <h2 id="heading-cannot">{cannotHelp.title}</h2>
                <ul className="quiet-list">
                  {(cannotHelp.items ?? []).map((item) => (
                    <li key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{renderCopy(item.body)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter config={config} />
      <PageViewTracker />
    </>
  );
}
