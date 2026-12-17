// Produces content/es-*.json (the Spanish pages) from the approved English
// content/*.json for every page that has a German counterpart. Not part of
// the build. Re-run for one page:  node scripts/make-es-content.mjs /maps/
// Game names, brands and hardware terms stay as they are (SHIELD); a leaf
// whose markdown links or bold marks come back changed keeps its source text.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const config = JSON.parse(readFileSync(join(ROOT, "lib/site-config.json"), "utf8"));
const ONLY = process.argv[2];
const SEP = "\n<<<ss>>>\n";
const SKIP_KEY = /^(href|url|id|slug|src|to|key|icon|image|imageAlt|logo|action|method|name|value|type|rel|target|language|contentKey|path|date|source)$/i;
const NO_TEXT = /^[^a-z]*$/;
const SHIELD = /\bHUNGER\b|\bGood Fun Corp(?:oration)?(?: Limited)?\b|\bSteam\b|MISSIVE [IVXLC]+|\bEasy Anti-Cheat\b|\bSarlat(?: Farm)?\b|\bUndercroft\b|\bChateau\b|\bGunsmith\b|\bTrapper\b|\bField Chemist\b|\bPowder Press\b|\bScavenger\b|\bDregs\b|\bEarly Access\b|\bPv[EP]\b|\bRAM\b|\bCPU\b|\bGPU\b|\bSSD\b|\bHDD\b|\bFAQ\b|\bDiscord\b|\bValve\b|\bUS\b|\bGTM-[A-Z0-9]+\b|\bG-[A-Z0-9]+\b/g;

function leaves(node, path, out) {
  if (typeof node === "string") {
    const key = path[path.length - 1];
    if (node.trim() && !SKIP_KEY.test(key ?? "") && !NO_TEXT.test(node) && !/^\/|^#|^\w+:\/\//.test(node.trim()) && !/^[a-z0-9-]+$/.test(node.trim())) out.push({ path: path.join("."), text: node });
  } else if (Array.isArray(node)) node.forEach((v, i) => leaves(v, [...path, String(i)], out));
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) leaves(v, [...path, k], out);
}
function setAt(root, dotted, value) {
  const parts = dotted.split(".");
  let o = root;
  for (const p of parts.slice(0, -1)) o = o[p];
  o[parts[parts.length - 1]] = value;
}
function chunks(texts) {
  const out = [];
  let cur = [];
  let len = 0;
  for (const t of texts) {
    if (cur.length && (len + t.length > 1200 || cur.length >= 40)) { out.push(cur); cur = []; len = 0; }
    cur.push(t);
    len += t.length;
  }
  if (cur.length) out.push(cur);
  return out;
}
const marks = (t) => JSON.stringify([t.match(/\]\([^)]*\)/g) ?? [], (t.match(/\*\*/g) ?? []).length, (t.match(/\[[^\]]*\]/g) ?? []).length]);
const shield = (t) => t.replace(SHIELD, (w) => `zxq${Buffer.from(w).toString("hex")}qxz`);
const unshield = (t) => t.replace(/zxq([0-9a-f]+)qxz/g, (_, h) => Buffer.from(h, "hex").toString("utf8"));

async function translate(texts) {
  const q = texts.join(SEP);
  const url = `https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=en&tl=es&dt=t&q=${encodeURIComponent(q)}`;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const out = data[0].map((s) => s[0]).join("").split(SEP);
      if (out.length !== texts.length) throw new Error(`parts ${out.length}/${texts.length}`);
      return out;
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  return [];
}

let done = 0;
let kept = 0;
for (const route of config.routes) {
  if (route.index === false || !route.contentKey || (ONLY && route.path !== ONLY)) continue;
  if (!existsSync(join(ROOT, "content", `de-${route.contentKey}.json`))) continue;
  const source = JSON.parse(readFileSync(join(ROOT, "content", `${route.contentKey}.json`), "utf8"));
  const found = [];
  leaves(source, [], found);
  const translated = [];
  for (const batch of chunks(found.map((f) => f.text))) {
    let out = await translate(batch.map(shield));
    for (let i = 0; i < batch.length; i++) {
      let value = unshield(out[i].trim());
      if (marks(value) !== marks(batch[i])) {
        const single = await translate([shield(batch[i])]);
        const again = single[0] ? unshield(single[0].trim()) : "";
        if (single[0] && marks(again) === marks(batch[i])) value = again;
        else { value = batch[i]; kept++; }
      }
      translated.push(value);
    }
    process.stdout.write(".");
  }
  found.forEach((f, i) => setAt(source, f.path, translated[i]));
  writeFileSync(join(ROOT, "content", `es-${route.contentKey}.json`), `${JSON.stringify(source, null, 2)}\n`);
  done++;
  console.log(`\n${route.path} -> es-${route.contentKey}.json (${found.length} strings)`);
}
console.log(`\n${done} pages, ${kept} strings kept in English`);
