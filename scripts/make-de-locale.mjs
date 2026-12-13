// Adds the German route set (code "de") to lib/site-config.json, one route per
// translated content/de-<key>.json page, with German nav labels.
// Run after content/de-*.json changes:  node scripts/make-de-locale.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const CONFIG = "lib/site-config.json";
const config = JSON.parse(readFileSync(CONFIG, "utf8"));
const navLabel = {
  home: "Start",
  "beginners-guide": "Anfängerleitfaden",
  items: "Items",
  maps: "Karten",
  loadouts: "Loadouts",
  talents: "Talente",
  professions: "Berufe",
  updates: "Updates",
  glossary: "Glossar",
  about: "Über uns",
  methodology: "Methodik",
  cheats: "Cheats & Kurzbefehle",
  "hunger-good-funcorp": "HUNGER Überblick",
};
const today = new Date().toISOString().slice(0, 10);
const routes = [];
for (const route of config.routes) {
  const key = route.contentKey;
  if (!navLabel[key] || !existsSync(`content/de-${key}.json`)) continue;
  const de = JSON.parse(readFileSync(`content/de-${key}.json`, "utf8"));
  const meta = de.meta ?? de.seo ?? {};
  routes.push({
    path: route.path,
    contentKey: `de-${key}`,
    title: meta.title ?? route.title,
    description: meta.description ?? route.description,
    index: true,
    navLabel: navLabel[key],
    translates: route.path,
    lastModified: today,
  });
}
const others = (config.locales ?? []).filter((l) => l.code !== "de");
config.locales = [...others, { code: "de", label: "Deutsch", ogLocale: "de_DE", routes }];
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + "\n");
console.log(routes.length, "German routes");
