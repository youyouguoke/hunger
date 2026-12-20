import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import { HomePage } from "./HomePage";
import { ContactPage } from "./ContactPage";
import { CookiesPage } from "./CookiesPage";
import { PrivacyPage } from "./PrivacyPage";
import { TermsPage } from "./TermsPage";
import { GuidesPage } from "./GuidesPage";
import { MapsPage } from "./MapsPage";
import { ItemsPage } from "./ItemsPage";
import { UpdatesPage } from "./UpdatesPage";
import { TalentsPage } from "./TalentsPage";
import { GlossaryPage } from "./GlossaryPage";
import { ItemDetailPage } from "./ItemDetailPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/beginners-guide/": GuidesPage,
  "/loadouts/": GuidesPage,
  "/quests/": GuidesPage,
  "/cheats/": GuidesPage,
  "/professions/": GuidesPage,
  "/methodology/": GuidesPage,
  "/about/": GuidesPage,
  "/items/": ItemsPage,
  "/updates/": UpdatesPage,
  "/maps/": MapsPage,
  "/talents/": TalentsPage,
  "/glossary/": GlossaryPage,
  "/hunger-good-funcorp/": GuidesPage,
  "/hunger-ps5/": GuidesPage,
};

// Dynamic detail routes (/items/{slug}/) are not config routes, so the
// lookup takes one extra step: any path under /items/ other than the table
// page resolves to the item detail page, which validates the slug itself
// (an unknown slug must 404, not render an empty shell).
export function nativeInteriorForPath(path: string): ComponentType<NativeRouteProps> | undefined {
  const direct = nativeRoutes[path];
  if (direct) return direct;
  if (path.startsWith("/items/") && path !== "/items/") return ItemDetailPage;
  return undefined;
}
