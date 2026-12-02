// The ONE copy renderer every route shares. Frozen-copy prose goes through
// renderCopy() so each inline markdown link [label](href) becomes a real <a>
// whose visible text is the label, and each **bold** span becomes <strong>.
// Every other word stays verbatim: the helper adds, drops and rewrites
// nothing. Outbound http(s) targets carry rel="nofollow noopener"; relative
// hrefs stay plain internal anchors. Never re-type this pattern per page —
// import renderCopy from here everywhere (content:markdown-link-leak).

import type { ReactNode } from "react";

const MARKDOWN_LINK = /\[([^\]]+)\]\(([^()\s]+)\)/g;
const BOLD_SPAN = /\*\*([^*]+)\*\*/g;

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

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

export function renderCopy(text: string | undefined | null): ReactNode {
  const value = String(text ?? "");
  if (!value) return null;
  const nodes: ReactNode[] = [];
  const pattern = new RegExp(MARKDOWN_LINK.source, "g");
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(value)) !== null) {
    if (match.index > last) nodes.push(...renderBoldSpans(value.slice(last, match.index), `t${last}`));
    const href = match[2];
    nodes.push(
      <a key={`l${match.index}`} href={href} rel={isExternalHref(href) ? "nofollow noopener" : undefined}>
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  if (last < value.length) nodes.push(...renderBoldSpans(value.slice(last), `t${last}`));
  return nodes;
}
