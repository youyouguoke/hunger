// The ONE copy renderer every route shares. Frozen-copy prose goes through
// renderCopy() so each inline markdown link [label](href) becomes a real <a>
// whose visible text is the label, and each **bold** span becomes <strong>.
// Every other word stays verbatim: the helper adds, drops and rewrites
// nothing. Outbound http(s) targets carry rel="nofollow noopener"; relative
// hrefs stay plain internal anchors. Never re-type this pattern per page —
// import renderCopy from here everywhere (content:markdown-link-leak).
//
// Links are found first: a link written inside a bold span
// (**Weapon: the [mace](/items/mace/)**) used to be swallowed whole by the
// bold rule and shown as raw bracket syntax (/loadouts/, 2026-12).

import type { ReactNode } from "react";

const MARKDOWN_LINK = /\[([^\]]+)\]\(([^()\s]+)\)/g;
const BOLD_SPAN = /\*\*([^*]+)\*\*/g;

function anchor(href: string, label: string, key: string): ReactNode {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a key={key} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>
    );
  }
  return <a key={key} href={href} data-prose-link="">{label}</a>;
}

/** Bold spans over plain text (a link never reaches here unexpanded). */
function renderBoldSpans(text: string, keyBase: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = new RegExp(BOLD_SPAN.source, "g");
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    nodes.push(<strong key={`${keyBase}-b${match.index}`}>{match[1]}</strong>);
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function renderLinks(text: string, keyBase: string, bold?: boolean): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = new RegExp(MARKDOWN_LINK.source, "g");
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      const plain = text.slice(last, match.index);
      if (bold) nodes.push(<strong key={`${keyBase}-t${last}`}>{plain}</strong>);
      else nodes.push(...renderBoldSpans(plain, `t${last}`));
    }
    const link = anchor(match[2], match[1], `${keyBase}-l${match.index}`);
    nodes.push(bold ? <strong key={`${keyBase}-sl${match.index}`}>{link}</strong> : link);
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    const plain = text.slice(last);
    if (bold) nodes.push(<strong key={`${keyBase}-t${last}`}>{plain}</strong>);
    else nodes.push(...renderBoldSpans(plain, `t${last}`));
  }
  return nodes;
}

export function renderCopy(text: string | undefined | null): ReactNode {
  const value = String(text ?? "");
  if (!value) return null;
  // Bold spans that contain a link are split open so the link still renders.
  const pattern = new RegExp(BOLD_SPAN.source, "g");
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(value)) !== null) {
    if (match.index > last) nodes.push(...renderLinks(value.slice(last, match.index), `t${last}`));
    nodes.push(...renderLinks(match[1], `b${match.index}`, true));
    last = match.index + match[0].length;
  }
  if (last < value.length) nodes.push(...renderLinks(value.slice(last), `t${last}`));
  return nodes;
}
