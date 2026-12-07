// Small "Related guides" links block, shared by the data/guide pages.
// Reuses the same markup the item detail page uses for its "Goes well with"
// list (section.article-section + ul.related-list), so no new styles.
export type RelatedLink = { href: string; label: string };

export function RelatedGuides({ links, id = "related-guides", heading = "Related guides" }: {
  links: RelatedLink[];
  id?: string;
  heading?: string;
}) {
  if (links.length === 0) return null;
  return (
    <section className="article-section" id={id}>
      <h2>{heading}</h2>
      <ul className="related-list">
        {links.map((link) => (
          <li key={link.href}><a href={link.href}>{link.label}</a></li>
        ))}
      </ul>
    </section>
  );
}
