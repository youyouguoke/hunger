// One-off helper that produced content/de-*.json (the German pages) from the
// approved English content/*.json. Not part of the build: a changed English
// page is re-translated by hand or by `node scripts/make-de-content.mjs`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const config = JSON.parse(readFileSync(join(ROOT, "lib/site-config.json"), "utf8"));
const ONLY = process.argv[2];
const SEP = "\n<<<ss>>>\n";
const SKIP_KEY = /^(href|url|id|slug|src|to|key|icon|image|imageAlt|logo|action|method|name|value|type|rel|target|language|contentKey|path)$/;
const NO_TEXT = /^[^a-z]*$/;

function leaves(node, path, out) {
  if (typeof node === "string") {
    const key = path[path.length - 1];
    const p = path.join(".");
    if (node.trim() && !SKIP_KEY.test(key) && !NO_TEXT.test(node) && !/^\/|^#|^\w+:\/\//.test(node.trim()) && !/^[a-z0-9-]+$/.test(node.trim())) out.push({ path: p, text: node });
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

async function translate(texts) {
  const q = texts.join(SEP);
  const url = `https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=en&tl=de&dt=t&q=${encodeURIComponent(q)}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data[0].map((s) => s[0]).join("").split(SEP);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}

const terms = JSON.parse(readFileSync(join(ROOT, "content/de-terms.json"), "utf8").replace(/^[^{]*\{/, "{"));
// proper nouns and game terms stay English: shield them with letter-only tokens
const shielded = Object.entries(terms).sort((a, b) => b[0].length - a[0].length);
const shield = (t) => shielded.reduce((s, [w, i], n) => s.split(w).join(`zxq${n}qxz`), t);
const unshield = (t) => t.replace(/zxq(\d+)qxz/gi, (_, n) => shielded[Number(n)][0]);

let done = 0;
for (const route of config.routes) {
  if (route.index === false || !route.contentKey || (ONLY && route.path !== ONLY)) continue;
  const source = JSON.parse(readFileSync(join(ROOT, "content", `${route.contentKey}.json`), "utf8"));
  const found = [];
  leaves(source, [], found);
  const batches = chunks(found.map((f) => f.text));
  const translated = [];
  for (const batch of batches) {
    const out = await translate(batch.map(shield));
    if (out.length !== batch.length) {
      translated.push(...await Promise.all(batch.map(async (t) => (await translate([t]))[0])));
    } else translated.push(...out);
    process.stdout.write(".");
  }
  found.forEach((f, i) => setAt(source, f.path, unshield(translated[i].trim())));
  writeFileSync(join(ROOT, "content", `de-${route.contentKey}.json`), `${JSON.stringify(source, null, 2)}\n`);
  done++;
  console.log(`\n${route.path} -> de-${route.contentKey}.json (${found.length} strings)`);
}
console.log(`\n${done} pages`);
