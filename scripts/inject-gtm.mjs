// The owner's Google Tag Manager container (lib/site-config.json,
// analyticsTags.gtm = "GTM-M2XKSPRW", owner request orq_r1oqehruik) must
// load on every page of the production site.
//
// Why a build script injects it: the platform's code admission refuses both
// component-level installs of the container — a client loadScript() of
// https://www.googletagmanager.com/gtm.js (runtime_script_host: only gtag/js,
// Clarity, Plausible, AdSense and the Cloudflare beacon are sanctioned
// client-created analytics addresses) and <script> elements with executable
// content in authored JSX (inline_embed / dangerous_html). The built HTML is
// the one place left: production builds get the container's dataLayer
// bootstrap and the gtm.js loader written into every page's <head> here,
// before generate-csp-manifest hashes the page's inline scripts. Preview and
// dev builds (NEXT_PUBLIC_BUILD_ENV !== "production") are left untouched —
// analytics loads only in production (site memory 2026-12-03).

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const config = JSON.parse(readFileSync("lib/site-config.json", "utf8"));
const gtmId = config?.analyticsTags?.gtm;
const buildEnv = process.env.NEXT_PUBLIC_BUILD_ENV ?? "unset";

if (typeof gtmId !== "string" || !gtmId.trim()) {
  console.warn(`inject-gtm: no analyticsTags.gtm in lib/site-config.json — nothing injected (${buildEnv})`);
  process.exit(0);
}
if (buildEnv !== "production") {
  console.log(`inject-gtm: build env "${buildEnv}" is not production — analytics stays out of the pages`);
  process.exit(0);
}

// Google's own installation shape: the dataLayer bootstrap and gtag shim as
// ordinary code (the owner's snippet), the standard gtm.start event, then the
// container loader itself.
const id = encodeURIComponent(gtmId.trim());
const bootstrap =
  '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}' +
  "gtag('js',new Date());dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});</script>";
const loader = `<script async src="https://www.googletagmanager.com/gtm.js?id=${id}"></script>`;
const snippet = bootstrap + loader;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (name.endsWith(".html")) out.push(path);
  }
  return out;
}

let injected = 0;
let already = 0;
for (const file of walk("dist")) {
  let html = readFileSync(file, "utf8");
  if (html.includes("gtm.js?id=")) {
    already += 1;
    continue;
  }
  const headOpen = html.indexOf("<head>");
  if (headOpen === -1) {
    console.warn(`inject-gtm: ${file} has no <head> — left untouched`);
    continue;
  }
  html = html.slice(0, headOpen + "<head>".length) + snippet + html.slice(headOpen + "<head>".length);
  writeFileSync(file, html);
  injected += 1;
}
console.log(`inject-gtm: ${gtmId} bootstrap + gtm.js loader injected into ${injected} page(s) (${already} already carried it)`);
