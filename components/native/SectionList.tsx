import type React from "react";
import type { PageContent, PageSection, PageTable } from "@/lib/content";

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
                    {cell}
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
export function SectionBlock({ section, after }: { section: PageSection; after?: React.ReactNode }) {
  return (
    <section className="article-section" id={section.id || undefined}>
      {section.anchors?.map((anchor) => (
        <span key={anchor} id={anchor} className="anchor-target" aria-hidden="true" />
      ))}
      <h2>{section.title}</h2>
      {section.body ? <Paragraphs body={section.body} /> : null}
      {section.items?.length ? (
        <ul className="section-items">
          {section.items.map((item) => (
            <li key={item.title}>
              <h3>{renderCopy(item.title)}</h3>
              <p>{renderCopy(item.body)}</p>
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
      {after ?? null}
      {section.table ? <DataTable table={section.table} /> : null}
    </section>
  );
}

// `after` is keyed by section id: what to show under that section, built from data.
export function SectionList({
  sections,
  after,
}: {
  sections?: PageSection[];
  after?: Record<string, React.ReactNode>;
}) {
  if (!sections?.length) return null;
  return (
    <>
      {sections.map((section) => (
        <SectionBlock key={section.id ?? section.title} section={section} after={after?.[section.id ?? ""]} />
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
