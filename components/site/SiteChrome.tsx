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
import { useEffect, useRef } from "react";
import { NavToggle } from "./NavToggle";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

function normalizePath(href: string): string {
  return href.endsWith("/") && href !== "/" ? href.slice(0, -1) : "/";
}

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = usePathname();
  const strings = uiStringsFor(config.language);
  const current = normalizePath(currentPath ?? pathname ?? "/");
  const switchRef = useRef<HTMLDetailsElement>(null);
  // One dropdown for every other language: closes on Escape and on a click
  // outside, and closes itself after a language is chosen (same page loads
  // in the new language).
  useEffect(() => {
    const el = switchRef.current;
    if (!el) return;
    const close = () => {
      if (el.open) el.open = false;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        (el.querySelector("summary") as HTMLElement | null)?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (el.open && !el.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);
  const switches = config.languageSwitches ?? (config.languageSwitch ? [config.languageSwitch] : []);
  const currentLanguage = config.language ?? "en";
  const currentLabel =
    config.locales?.find((locale) => locale.code === currentLanguage)?.label ?? "English";
  return (
    <header className="site">
      <div className="container site-inner">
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
        {switches.length > 0 ? (
          <details className="brand lang-switch" ref={switchRef}>
            <summary aria-label={`${strings.langSwitch}: ${currentLabel}`} title={strings.langSwitch}>
              <span>{currentLabel}</span>
              <svg className="lang-switch-chevron" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <nav className="lang-switch-menu" aria-label={strings.langSwitch}>
              <ul>
                {switches.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} lang={item.hreflang} hrefLang={item.hreflang} aria-label={`${strings.langSwitch}: ${item.label}`}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        ) : null}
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
