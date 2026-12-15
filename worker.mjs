// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

// --- Canonical host and retained styles (Shipsite starter v1) -------------

export function publicHostRedirect(request, env) {
  if (env.SHIPSITE_ENVIRONMENT !== "production" || !["GET", "HEAD"].includes(request.method)) return null;
  const url = new URL(request.url);
  let site;
  try { site = new URL(env.NEXT_PUBLIC_SITE_URL); } catch { return null; }
  if (site.protocol !== "https:" || site.port || site.pathname !== "/" || url.port || url.protocol !== "https:" ||
      !site.hostname.includes(".") || /(?:^|\.)(?:workers\.dev|pages\.dev|localhost)$/.test(site.hostname)) return null;
  const twin = site.hostname.startsWith("www.") ? site.hostname.slice(4) : "www." + site.hostname;
  if (url.hostname !== twin || !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$|^\/(?:robots\.txt|sitemap\.xml)$/i.test(url.pathname) ||
      /\/(?:api|auth|oauth|callback|login|logout|sign-?in|sign-?up|account|billing|checkout|pay|payment|webhook|admin)(?:\/|$)/i.test(url.pathname) ||
      /(?:^|[?&])(?:code|token|state|session_id)=/i.test(url.search)) return null;
  url.hostname = site.hostname;
  return url.href;
}

async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      !/^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && /^text\/css\b/i.test(old.headers.get("Content-Type"))) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && /^text\/css\b/i.test(response.headers.get("Content-Type")) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control"))) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
}

// --- The site's own API (backend-contract.md, owner-accounts.md) -----------

function apiJson(payload, status, extraHeaders) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(extraHeaders ?? {}),
  });
  return new Response(JSON.stringify(payload), { status, headers });
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

const CONTACT_TOPICS = new Set(["correction", "question", "privacy"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function handleContact(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return apiJson({ error: "invalid_input", fields: {} }, 400);
  }
  const name = typeof body?.name === "string" ? body.name : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const topic = typeof body?.topic === "string" ? body.topic : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const fields = {};
  if (name.length > 100) fields.name = "too_long";
  if (!email) fields.email = "required";
  else if (email.length > 200 || !EMAIL_PATTERN.test(email)) fields.email = "invalid";
  if (!CONTACT_TOPICS.has(topic)) fields.topic = topic ? "invalid" : "required";
  if (!message) fields.message = "required";
  else if (message.length > 4000) fields.message = "too_long";
  if (Object.keys(fields).length > 0) return apiJson({ error: "invalid_input", fields }, 400);
  if (!env.DB) return apiJson({ error: "storage_unavailable" }, 503);

  // Contract rate limits: 3 per rolling 10 minutes, 20 per rolling day per
  // visitor, keyed on the QA visit header when present, else a hash of the
  // visitor IP (the raw IP is never stored).
  const rateKey = request.headers.get("x-shipsite-qa-visit") ?? `ip:${request.headers.get("cf-connecting-ip") ?? "unknown"}`;
  const ipHash = await sha256Hex(rateKey);
  const now = Date.now();
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE ip_hash = ? AND created_at >= ?",
  )
    .bind(ipHash, new Date(now - 10 * 60 * 1000).toISOString())
    .first();
  if ((recent?.n ?? 0) >= 3) {
    return apiJson({ error: "rate_limited", retry_after_seconds: 600 }, 429, { "Retry-After": "600" });
  }
  const daily = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE ip_hash = ? AND created_at >= ?",
  )
    .bind(ipHash, new Date(now - 24 * 60 * 60 * 1000).toISOString())
    .first();
  if ((daily?.n ?? 0) >= 20) {
    return apiJson({ error: "rate_limited", retry_after_seconds: 600 }, 429, { "Retry-After": "600" });
  }

  const id = `msg_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
  await env.DB.prepare(
    "INSERT INTO shipsite_contact_messages (id, path, payload, name, email, topic, message, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  )
    .bind(
      id,
      new URL(request.url).pathname,
      JSON.stringify({ name, email, topic, message }),
      name,
      email,
      topic,
      message,
      ipHash,
      new Date(now).toISOString(),
    )
    .run();
  return apiJson({ ok: true, received: true }, 202);
}

// Owner-accounts contract: purchase, refund and checkout_* events belong to
// the Worker (the payment webhook carries them); a browser may never write
// one, so those names are refused before anything is stored.
const BROWSER_FORBIDDEN_EVENTS = new Set(["purchase", "refund"]);

async function handleEvent(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return apiJson({ error: "invalid_input" }, 400);
  }
  const name = typeof body?.name === "string" ? body.name : "";
  if (!name || name.length > 64) return apiJson({ error: "invalid_input" }, 400);
  if (BROWSER_FORBIDDEN_EVENTS.has(name) || name.startsWith("checkout_")) {
    return apiJson({ error: "worker_only_event" }, 400);
  }
  if (!env.DB) return apiJson({ error: "storage_unavailable" }, 503);
  const props =
    body?.props && typeof body.props === "object" && !Array.isArray(body.props) ? body.props : {};
  const id = `evt_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
  const path = typeof body?.path === "string" ? body.path.slice(0, 200) : null;
  await env.DB.prepare(
    "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, NULL)",
  )
    .bind(id, name, path, JSON.stringify(props), new Date().toISOString())
    .run();
  return apiJson({ ok: true }, 202);
}

// The updates page's live anti-cheat line (parity P6): the newest word from
// the developer's own Steam news feed, cached one hour. It never 500s — if
// the feed cannot be reached the bundled fallback state is returned, which
// is exactly what the static page already shows.
const EAC_FEED = "https://store.steampowered.com/api/appnews?appid=1752080&count=20&l=english";
const EAC_FALLBACK_PAYLOAD = {
  state: "enabled",
  detail: "Easy Anti-Cheat runs at kernel level; it was active throughout the open beta's November 27–29 run and ships with Early Access on December 3.",
  checkedAt: "2026-12-02",
  sourceUrl: "https://store.steampowered.com/app/1752080/",
};
let eacCache = { at: 0, payload: null };

async function eacStatusPayload() {
  const now = Date.now();
  if (eacCache.payload && now - eacCache.at < 60 * 60 * 1000) return eacCache.payload;
  try {
    const response = await fetch(EAC_FEED, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`status_${response.status}`);
    const feed = await response.json();
    const items = Array.isArray(feed?.appnews?.newsitems) ? feed.appnews.newsitems : [];
    const hit = items.find((item) => /anti-?\s?cheat|\beac\b/i.test(`${item?.title ?? ""} ${item?.contents ?? ""}`));
    const checkedAt = new Date().toISOString().slice(0, 10);
    const payload = hit
      ? {
          state: /enable|active|kernel|installed|turned on|is live/i.test(`${hit.title ?? ""} ${hit.contents ?? ""}`)
            ? "enabled"
            : "unknown",
          detail: `Latest word from the developer's Steam feed — “${String(hit.title ?? "HUNGER update").slice(0, 120)}”: ${
            String(hit.contents ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220) ||
            "the feed's newest post mentions the anti-cheat."
          }`,
          checkedAt,
          sourceUrl: typeof hit.url === "string" && hit.url ? hit.url : EAC_FALLBACK_PAYLOAD.sourceUrl,
        }
      : {
          ...EAC_FALLBACK_PAYLOAD,
          checkedAt,
          detail: `${EAC_FALLBACK_PAYLOAD.detail} (The developer's Steam feed names no anti-cheat change today.)`,
        };
    eacCache = { at: now, payload };
    return payload;
  } catch {
    return eacCache.payload ?? EAC_FALLBACK_PAYLOAD;
  }
}

// A visitor who opens a backend address in a tab gets the human page, never
// raw JSON or an error dump: GET on the contact route redirects to the
// contact page, GET on the events route to the guide home.
async function handleApiRoute(request, env, pathname) {
  // /api/health is the backend smoke's liveness probe: JSON 200, answered
  // before the visitor-redirect branch below so GET still gets JSON.
  if (pathname === "/api/health") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return apiJson({ error: "method_not_allowed" }, 405, { Allow: "GET, HEAD" });
    }
    return apiJson({ ok: true }, 200);
  }
  // The updates page's live anti-cheat line (parity P6): JSON for the page's
  // own fetch, answered before the human-redirect branch below.
  if (pathname === "/api/updates/eac") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return apiJson({ error: "method_not_allowed" }, 405, { Allow: "GET, HEAD" });
    }
    return apiJson(await eacStatusPayload(), 200, { "Cache-Control": "public, max-age=1800" });
  }
  if (request.method === "GET" || request.method === "HEAD") {
    const target = pathname === "/api/_site/contact" ? "/contact/" : "/";
    return new Response(null, {
      status: 303,
      headers: { Location: new URL(target, request.url).toString() },
    });
  }
  if (request.method !== "POST") {
    return apiJson({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  }
  return pathname === "/api/_site/contact" ? handleContact(request, env) : handleEvent(request, env);
}

export default {
  async fetch(request, env, ctx) {
    // The production release gate requires the production Worker to answer
    // its own *.workers.dev address with a 301 to the owner's domain, since
    // the domain (hungergameguide.com) is the site's only public address.
    // Preview keeps its workers.dev address, and the custom domain never
    // matches a workers.dev host, so the redirect can never loop.
    if (env.SHIPSITE_ENVIRONMENT === "production") {
      const host = new URL(request.url).hostname.toLowerCase();
      if (host === "workers.dev" || host.endsWith(".workers.dev")) {
        const u = new URL(request.url);
        return new Response(null, { status: 301, headers: { Location: "https://hungergameguide.com" + u.pathname + u.search, "Cache-Control": "public, max-age=3600" } });
      }
    }

    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600" } });

    // The site's own API routes (backend-contract.md): the contact form's
    // POST /api/_site/contact and the event pipeline's POST /api/_site/events,
    // answered before the asset layer so they never fall through to 404.html.
    const requestPath = new URL(request.url).pathname;
    // /patch-notes/ is the update log's older name (the home card and the
    // PRD both say "patch notes"); the page lives at /updates/. One 308 from
    // either slash form, straight to the real page.
    if (requestPath === "/patch-notes" || requestPath === "/patch-notes/") {
      return new Response(null, {
        status: 308,
        headers: {
          Location: new URL("/updates/", request.url).toString(),
          "Cache-Control": "public, max-age=86400",
          ...(env.SHIPSITE_ENVIRONMENT === "preview" ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
        },
      });
    }
    // ads.txt answers only once the owner's ad network is connected (P26):
    // its body arrives as the ADS_TXT wrangler var. Unset, the route falls
    // through to the asset layer like any other miss.
    if (requestPath === "/ads.txt" && typeof env.ADS_TXT === "string" && env.ADS_TXT.length > 0) {
      return new Response(env.ADS_TXT, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }
    if (requestPath === "/api/_site/contact" || requestPath === "/api/_site/events" || requestPath === "/api/health" || requestPath === "/api/updates/eac") {
      const apiResponse = await handleApiRoute(request, env, requestPath);
      const apiHeaders = new Headers(apiResponse.headers);
      const apiPreview = env.SHIPSITE_ENVIRONMENT === "preview";
      apiHeaders.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-ancestors ${apiPreview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self'`);
      apiHeaders.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
      apiHeaders.set("X-Content-Type-Options", "nosniff");
      apiHeaders.set("Referrer-Policy", referrerPolicyFor(request.url));
      apiHeaders.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
      if (apiPreview) apiHeaders.delete("X-Frame-Options");
      else apiHeaders.set("X-Frame-Options", "DENY");
      return new Response(apiResponse.body, { status: apiResponse.status, headers: apiHeaders });
    }

    // The canonical host (NEXT_PUBLIC_SITE_URL) and its www/apex twin: on
    // production a static public page opened on the twin is sent to the
    // canonical host once, permanently. API, auth, payment and preview
    // addresses are never redirected here.
    const canonicalTarget = publicHostRedirect(request, env);
    // The redirect goes through the same header path as every page (transport
    // rules, security headers, preview noindex).
    let response = canonicalTarget
      ? new Response(null, { status: 308, headers: { Location: canonicalTarget, "Cache-Control": "public, max-age=86400" } })
      : await env.ASSETS.fetch(request);
    // A stylesheet that was on the previous release (still named in a
    // cached page) is served from the Cache API after this release dropped
    // it, so no page loads unstyled.
    response = await retainedStyle(request, response, env, ctx);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(new URL(request.url).pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    if (preview) headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    return new Response(response.body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
  // Domain mail: forward to the owner first, then keep a copy for the Studio inbox.
  async email(message, env, ctx) {
    let forwarded = true;
    try { await message.forward(env.SHIPSITE_MAIL_FORWARD_TO); } catch (error) { forwarded = false; console.warn("mail_forward_failed", String(error)); }
    let raw = "";
    try {
      const reader = message.raw.getReader();
      const parts = [];
      let size = 0;
      while (size < 65536) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        size += value.byteLength;
      }
      reader.cancel().catch(() => {});
      const bytes = new Uint8Array(Math.min(size, 65536));
      let at = 0;
      for (const part of parts) {
        const take = part.subarray(0, bytes.length - at);
        bytes.set(take, at);
        at += take.length;
        if (at >= bytes.length) break;
      }
      raw = new TextDecoder().decode(bytes);
    } catch {}
    const attachments = [...raw.matchAll(/filename\*?=(?:"([^"]{1,200})"|([^;\r\n]{1,200}))/gi)].map((m) => (m[1] || m[2]).trim()).slice(0, 20);
    const keep = (async () => {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY, path TEXT, payload TEXT, created_at TEXT)").run();
      await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)")
        .bind("msg_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16), "mail:" + message.to,
          JSON.stringify({ channel: "email", from: message.from, to: message.to, forwarded, attachments, raw }), new Date().toISOString())
        .run();
    })();
    if (forwarded) { ctx.waitUntil(keep.catch((error) => console.warn("mail_copy_failed", String(error)))); return; }
    try { await keep; } catch (error) { console.warn("mail_copy_failed", String(error)); message.setReject("Temporary delivery failure, please try again later"); }
  },
};
