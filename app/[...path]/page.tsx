import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig, resolveRoute, normalizeRoutePath, localePublicPath, isPreviewDeployment, absoluteSiteUrl } from "@/lib/site-config";
import { loadPageContent } from "@/lib/content-loader";
import { PageRenderer } from "@/components/PageRenderer";
import { ITEMS, itemBySlug } from "@/lib/data/items";
import type { PageContent } from "@/lib/content";
import type { Item } from "@/lib/data/items";
import type { Route } from "@/lib/site-config";

type Params = { path: string[] };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

function itemDetailPath(path?: string[]) {
  if (!path || path.length !== 2 || path[0] !== "items") return undefined;
  return itemBySlug(path[1]);
}

export async function generateStaticParams() {
  // Primary inner pages plus every locale page. The locale homepage is an
  // inner path here ("/es/" -> ["es"]), so it is never filtered out.
  const primary = siteConfig.routes
    .filter((r) => normalizeRoutePath(r.path) !== "/")
    .map((r) => ({ path: r.path.split("/").filter(Boolean) }));
  const locales = (siteConfig.locales ?? []).flatMap((locale) =>
    locale.routes.map((r) => ({ path: localePublicPath(locale.code, r.path).split("/").filter(Boolean) })));
  const items = ITEMS.map((item) => ({ path: ["items", item.slug] }));
  // Item pages are generated from ITEMS. A growth route that names one of those
  // slugs would otherwise emit a second static page at the same path.
  const itemPaths = new Set(items.map((item) => item.path.join("/")));
  const uniquePrimary = primary.filter((entry) => !itemPaths.has(entry.path.join("/")));
  return [...uniquePrimary, ...items, ...locales];
}

/** The name as searchers type it: the item's own name, with a second spelling in brackets when it has one. */
function itemSeoName(item: Item): string {
  // Growth titles are search titles only. item.title is also the visible h1
  // (ItemDetailPage), so a growth-only title must not be stored there.
  if (item.slug === "belier") return "Hunger Bélier: stats, recipe and where to find";
  return item.title ?? (item.alsoSpelled ? `${item.name} (${item.alsoSpelled})` : item.name);
}

/** The one-liner with that second spelling in its first sentence, then the standing description tail. An item that ships its own meta description wins. */
function itemSeoDescription(item: Item): string {
  if (item.metaDescription) return item.metaDescription;
  let opening = item.oneLiner;
  if (item.alsoSpelled) {
    opening = opening.replace(item.name, `${item.name} (${item.alsoSpelled.toLowerCase()})`);
  }
  return `${opening} Stats, crafting recipe, where to find it, and a worth-carrying verdict — checked in the open-beta build on ${formatDate(item.observedAt)}.`.slice(0, 300);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { path } = await params;
  const item = itemDetailPath(path);
  if (item) {
    const canonical = absoluteSiteUrl(`/items/${item.slug}/`);
    return {
      title: itemSeoName(item),
      description: itemSeoDescription(item),
      alternates: { canonical },
      robots: isPreviewDeployment()
        ? { index: false, follow: false }
        : { index: true, follow: true },
    };
  }
  const resolved = resolveRoute("/" + (path?.join("/") ?? ""));
  const route = resolved?.route;
  const content = route ? await loadPageContent(route.contentKey, route) : null;
  return {
    // The same chain PageRenderer uses for pageTitle/pageDescription.
    title: content?.title || route?.title || content?.h1 || siteConfig.title,
    description: (content?.description || route?.description || content?.heroText || content?.h1 || siteConfig.description || "").slice(0, 300),
    alternates: { canonical: absoluteSiteUrl(route?.canonical ?? "/" + (path?.join("/") ?? "") + "/") },
    // Next injects this as the single <meta name="robots">; PageRenderer emits
    // none. A preview must lead with noindex,follow so it never enters the index.
    robots: isPreviewDeployment()
      ? { index: false, follow: false }
      : { index: route?.index ?? true, follow: true },
  };
}

export default async function CatchAllPage({ params }: { params: Promise<Params> }) {
  const { path } = await params;
  const item = itemDetailPath(path);
  if (item) {
    const route: Route = {
      path: `/items/${item.slug}/`,
      contentKey: "item-detail",
      title: itemSeoName(item),
      description: itemSeoDescription(item),
      index: true,
      canonical: `/items/${item.slug}/`,
      navLabel: item.name,
    };
    const content: PageContent = {
      h1: `${item.name} — stats, recipe & where to find`,
      title: route.title,
      description: route.description,
      heroText: item.oneLiner,
      ctas: [],
      sections: [],
    };
    return <PageRenderer route={route} content={content} config={siteConfig} />;
  }
  const resolved = resolveRoute("/" + (path?.join("/") ?? ""));
  if (!resolved) return notFound();
  const content = await loadPageContent(resolved.route.contentKey, resolved.route);
  return <PageRenderer route={resolved.route} content={content} config={siteConfig} locale={resolved.locale ?? undefined} />;
}
