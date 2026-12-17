// Adds the Spanish route set (code "es") to lib/site-config.json, one route per
// translated content/es-<key>.json page, with Spanish nav labels and the page's
// own translated title and description.
// Run after content/es-*.json changes:  node scripts/make-es-locale.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const CONFIG = "lib/site-config.json";
const config = JSON.parse(readFileSync(CONFIG, "utf8"));
const navLabel = {
  home: "Inicio",
  "beginners-guide": "Guía para principiantes",
  items: "Objetos",
  maps: "Mapas",
  loadouts: "Loadouts",
  talents: "Talentos",
  professions: "Oficios",
  updates: "Actualizaciones",
  glossary: "Glosario",
  about: "Acerca de",
  methodology: "Metodología",
  cheats: "Trucos y atajos",
  "hunger-good-funcorp": "Presentación de HUNGER",
};
const today = new Date().toISOString().slice(0, 10);
const routes = [];
for (const route of config.routes) {
  const key = route.contentKey;
  if (!navLabel[key] || !existsSync(`content/es-${key}.json`)) continue;
  const fr = JSON.parse(readFileSync(`content/es-${key}.json`, "utf8"));
  const previous = (config.locales ?? []).find((l) => l.code === "es")?.routes.find((r) => r.path === route.path);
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
const others = (config.locales ?? []).filter((l) => l.code !== "es");
config.locales = [...others, { code: "es", label: "Español", ogLocale: "es_ES", routes }];
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + "\n");
console.log(routes.length, "Spanish routes");
