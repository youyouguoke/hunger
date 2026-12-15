import type React from "react";
import type { PageContent, PageSection, PageTable } from "@/lib/content";
import { renderCopy } from "@/components/site/CopyText";
import { Section } from "@/components/Layout";
import { ITEMS } from "@/lib/data/items";

/** Key numbers beside the verdict prose: how many items in the compendium carry each verdict word. */
export function VerdictCounts() {
  const counts = new Map<string, number>();
  for (const item of ITEMS) {
    const verdict = item.worthIt?.verdict?.trim();
    if (verdict) counts.set(verdict, (counts.get(verdict) ?? 0) + 1);
  }
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption>Verdicts in the compendium</caption>
        <thead>
          <tr><th scope="col">Verdict</th><th scope="col">Items</th></tr>
        </thead>
        <tbody>
          {[...counts].map(([verdict, count]) => (
            <tr key={verdict}><th scope="row">{verdict}</th><td>{count}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function formatDate(iso?: string): string {
  if (!iso) return "";
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return iso;
  const [y, m, d] = parts as [number, number, number];
  const months = [
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December",
  ];
  return `${months[m - 1]} ${d}, ${y}`;
}

const statusLabels: Record<string, string> = {
  working: "Verified",
  working_partial: "Partly verified",
  unconfirmed: "Unconfirmed",
};

export function StatusChip({ status }: { status?: string }) {
  if (!status) return null;
  const label = statusLabels[status] ?? status;
  return <span className={`status-chip status-${status}`}>{label}</span>;
}

export function DataTable({ table }: { table: PageTable }) {
  if (!table?.columns?.length) return null;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {table.columns.map((col) => (
              <th key={col} scope="col">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(table.rows ?? []).map((row, i) => {
            // A checked date belongs only beside the row's source link: the site's own
    // figures that cite nothing carry their status alone.
    const metaBits: string[] = [];
    if (row.status) metaBits.push(statusLabels[row.status] ?? row.status);
    if (row.sourceUrl && row.observedAt) metaBits.push(`checked ${formatDate(row.observedAt)}`);
            const last = row.cells.length - 1;
            return (
              <tr key={i}>
                {row.cells.map((cell, j) => (
                  <td key={j}>
                    {renderCopy(cell)}
                    {j === last && metaBits.length > 0 ? (
                      <span className="row-meta">{metaBits.join(" · ")}</span>
                    ) : null}
                    {j === last && row.sourceUrl ? (
                      <span className="row-meta">
                        <a className="source-link" href={row.sourceUrl} rel="noopener">Source</a>
                      </span>
                    ) : null}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {/* A table with its own Checked column already shows the date per row: the note
          would repeat what the columns say, so it is said once, by the table. */}
      {table.lastCheckedAt &&
      !table.columns.some((col) => /checked|date/i.test(col)) &&
      (table.rows ?? []).some((row) => row.sourceUrl) ? (
        <p className="table-note">
          Every row carries its own status, checked date and source link. Table last checked {formatDate(table.lastCheckedAt)}.
        </p>
      ) : null}
    </div>
  );
}

/**
 * A long list item that opens on a bold phrase reads as a wall: its first sentence stands alone as the
 * conclusion, and what follows expands it as short points. Nothing is dropped or reworded.
 */
export function ConclusionThenPoints({ body, className }: { body: string; className?: string }) {
  // The conclusion is the first sentence; the rest becomes short bullets. A bullet is closed only
  // when its bold spans are balanced, so a sentence never splits a bold phrase open.
  const sentences = body.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+(?:["”’)*]+)?(?:\s+|$)|[^.!?]+$/g) ?? [body];
  if (sentences.length < 2) return <p>{renderCopy(body)}</p>;
  const balanced = (text: string) => (text.match(/\*\*/g) ?? []).length % 2 === 0;
  // The conclusion opens with the first sentence and runs until its bold phrase is closed.
  let first = "";
  let start = 0;
  while (start < sentences.length) {
    first = `${first} ${sentences[start].trim()}`.trim();
    start += 1;
    if (balanced(first)) break;
  }
  const rest: string[] = [];
  let open = "";
  for (const sentence of sentences.slice(start)) {
    const text = sentence.trim();
    if (!text) continue;
    open = open ? `${open} ${text}` : text;
    if (balanced(open)) {
      rest.push(open);
      open = "";
    }
  }
  if (open) rest.push(open);
  if (!rest.length) return <p>{renderCopy(body)}</p>;
  return (
    <div className={className}>
      <p className="item-conclusion">{renderCopy(first)}</p>
      <ul className="item-points">
        {rest.map((sentence, i) => (
          <li key={i}>{renderCopy(sentence)}</li>
        ))}
      </ul>
    </div>
  );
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

/** `after`: a block built from data (a table, a stat list) shown under the section's own text. */
/** The section's own text, shared by the plain article section and the layout kit's Section. */
function BlockBody({ section }: { section: PageSection }) {
  return (
    <>
      {section.body ? <Paragraphs body={section.body} /> : null}
      {section.items?.length ? (
        <ul className="section-items">
          {section.items.map((item) => (
            <li key={item.title}>
              <h3>{renderCopy(item.title)}</h3>
              {item.body.length >= 240 ? (
                <ConclusionThenPoints body={item.body} />
              ) : (
                <p>{renderCopy(item.body)}</p>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {section.steps?.length ? (
        <ol className="section-steps">
          {section.steps.map((step) => (
            <li key={step.title}>
              <h3>{renderCopy(step.title)}</h3>
              <p>{renderCopy(step.body)}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </>
  );
}

/**
 * A reading section beside the layout kit's Section: what the section already has that belongs
 * beside its prose (key numbers, a table) goes in its aside, so no half of the screen stays empty.
 */
function AsideBlock({ section, after, aside }: { section: PageSection; after?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <Section id={section.id} title={section.title} aside={aside} className="article-section">
      <BlockBody section={section} />
      {after ?? null}
    </Section>
  );
}

export function SectionBlock({ section, after, aside }: { section: PageSection; after?: React.ReactNode; aside?: React.ReactNode }) {
  if (aside) return <AsideBlock section={section} after={after} aside={aside} />;
  return (
    <section className="article-section" id={section.id || undefined}>
      {section.anchors?.map((anchor) => (
        <span key={anchor} id={anchor} className="anchor-target" aria-hidden="true" />
      ))}
      <h2>{section.title}</h2>
      <BlockBody section={section} />
      {after ?? null}
      {section.table ? <DataTable table={section.table} /> : null}
    </section>
  );
}

// `after` is keyed by section id: what to show under that section, built from data.
export function SectionList({
  sections,
  after,
  asides,
}: {
  sections?: PageSection[];
  after?: Record<string, React.ReactNode>;
  asides?: Record<string, React.ReactNode>;
}) {
  if (!sections?.length) return null;
  return (
    <>
      {sections.map((section) => (
        <SectionBlock key={section.id ?? section.title} section={section} after={after?.[section.id ?? ""]} aside={asides?.[section.id ?? ""]} />
      ))}
    </>
  );
}

export function FaqList({ faq }: { faq?: NonNullable<PageContent["faq"]> }) {
  if (!faq?.length) return null;
  return (
    <dl className="faq-list">
      {faq.map((entry) => (
        <div className="faq-entry" key={entry.question}>
          <dt>{entry.question}</dt>
          <dd>{renderCopy(entry.answer)}</dd>
        </div>
      ))}
    </dl>
  );
}

