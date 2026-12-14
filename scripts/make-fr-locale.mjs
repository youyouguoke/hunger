// Adds the French route set (code "fr") to lib/site-config.json, one route per
// translated content/fr-<key>.json page, with French nav labels and the page's
// own translated title and description.
// Run after content/fr-*.json changes:  node scripts/make-fr-locale.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const CONFIG = "lib/site-config.json";
const config = JSON.parse(readFileSync(CONFIG, "utf8"));
const navLabel = {
  home: "Start",
  "beginners-guide": "Guide du débutant",
  items: "Objets",
  maps: "Cartes",
  loadouts: "Loadouts",
  talents: "Talents",
  professions: "Métiers",
  updates: "Mises à jour",
  glossary: "Glossaire",
  about: "À propos",
  methodology: "Méthodologie",
  cheats: "Cheats et raccourcis",
  "hunger-good-funcorp": "Présentation de HUNGER",
};
const today = new Date().toISOString().slice(0, 10);
const routes = [];
for (const route of config.routes) {
  const key = route.contentKey;
  if (!navLabel[key] || !existsSync(`content/fr-${key}.json`)) continue;
  const fr = JSON.parse(readFileSync(`content/fr-${key}.json`, "utf8"));
  const previous = (config.locales ?? []).find((l) => l.code === "fr")?.routes.find((r) => r.path === route.path);
  routes.push({
    path: route.path,
    contentKey: `fr-${key}`,
    title: fr.title ?? previous?.title ?? route.title,
    description: fr.description ?? previous?.description ?? route.description,
    index: true,
    navLabel: navLabel[key],
    translates: route.path,
    ...(previous?.sourceHash ? { sourceHash: previous.sourceHash } : {}),
    lastModified: today,
  });
}
const others = (config.locales ?? []).filter((l) => l.code !== "fr");
config.locales = [...others, { code: "fr", label: "Français", ogLocale: "fr_FR", routes }];
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + "\n");
console.log(routes.length, "French routes");
