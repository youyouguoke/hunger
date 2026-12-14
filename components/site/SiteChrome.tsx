"use client";

// The site's shared chrome: a quiet bar (brand mark, wordmark, the nav from
// config with aria-current) and the footer (config.footerGroups +
// config.footerNote). Every page renders both; the words the chrome itself
// writes come from ui-strings. The header takes the page's config as a prop
// and reads the current path itself with usePathname — currentPath stays an
// optional override for pages that know their exact static path — so
// aria-current never depends on a page passing one.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavToggle } from "./NavToggle";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

function normalizePath(href: string): string {
  return href.endsWith("/") && href !== "/" ? href.slice(0, -1) : href;
}

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = usePathname();
  const strings = uiStringsFor(config.language);
  const current = normalizePath(currentPath ?? pathname ?? "/");
  return (
    <header className="site">
      <div className="container site-inner">
        <a className="skip-link" href="#main">
          {strings.skipToContent}
        </a>
        <Link className="brand" href="/" aria-label={`${config.brandName ?? "HUNGER Guide"} — ${strings.brandHome}`}>
          {config.brandLogo ? (
            <img src={config.brandLogo} alt="" width={34} height={34} className="brand-logo" />
          ) : null}
          <span className="wordmark">HUNGER GUIDE</span>
        </Link>
        <NavToggle language={config.language}>
        <nav className="main" aria-label={strings.navAria}>
          {config.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={normalizePath(item.href) === current ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        </NavToggle>
        {(config.languageSwitches ?? (config.languageSwitch ? [config.languageSwitch] : [])).map((item) => (
          <Link key={item.href} className="brand lang-switch" href={item.href} lang={item.hreflang} aria-label={`${strings.langSwitch}: ${item.label}`}>
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const strings = uiStringsFor(config.language);
  const groups = config.footerGroups ?? [];
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="foot-grid">
          {groups.map((group) => (
            <div key={group.title} className="foot-col">
              <h3>{strings.footTitles[group.title] ?? group.title}</h3>
              <ul className="foot-links">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href}>{strings.footLabels[link.label] ?? link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="foot-note">
          {config.contactEmail ? (
            <p className="foot-contact">
              {strings.footContact} <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>
            </p>
          ) : null}
          <p lang={config.language && config.language !== "en" ? config.language : undefined}>{strings.footNote || config.footerNote}</p>
          <p className="foot-copy" lang={config.language && config.language !== "en" ? config.language : undefined}>© {year} HUNGER Guide. {strings.footCopy}</p>
        </div>
      </div>
    </footer>
  );
}
