// Serveur neV.MANGA — application Node dynamique, sans dépendance externe.
// Les pages sont rendues côté serveur à partir de data/content.json.
import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { brotliCompressSync, gzipSync, constants as zconst } from "node:zlib";
import { readFile, writeFile, unlink, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadData, search } from "./lib/data.js";
import { pages } from "./lib/pages.js";
import { platform } from "./lib/pages2.js";
import { loadWorks, STATUSES, newSlug } from "./lib/works.js";
import { getStore, mutate, newId, dataDir, replaceAll } from "./lib/store.js";
import { studioEnabled, passwordOk, makeSession, readSession, sessionCookie } from "./lib/auth.js";
import { setFooterWorks } from "./lib/html.js";

process.on("unhandledRejection", (e) => console.error("unhandledRejection:", e?.message || e));
const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 3000;
const assetsDir = path.join(root, "assets");

const clientFiles = {
  "/styles.css": ["public/styles.css", "text/css; charset=utf-8"],
  "/app.js": ["public/app.js", "text/javascript; charset=utf-8"],
  "/boot.js": ["public/boot.js", "text/javascript; charset=utf-8"],
  "/studio.js": ["public/studio.js", "text/javascript; charset=utf-8"],
  "/map.js": ["public/map.js", "text/javascript; charset=utf-8"],
  "/fonts.css": ["public/fonts.css", "text/css; charset=utf-8"],
  "/kumao.js": ["public/kumao.js", "text/javascript; charset=utf-8"],
  "/kumao-gate.js": ["public/kumao-gate.js", "text/javascript; charset=utf-8"],
  "/transitions.js": ["public/transitions.js", "text/javascript; charset=utf-8"],
  "/manifest.webmanifest": ["manifest.webmanifest", "application/manifest+json; charset=utf-8"],
};
const assetTypes = { ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };

// ---- médiathèque du Studio : formats vérifiés par signature (pas seulement par extension) ----
const MEDIA_MAX = 5 * 1024 * 1024;
function sniffImage(buf) {
  if (buf.length > 12 && buf[0] === 0x89 && buf.toString("latin1", 1, 4) === "PNG") return ["png", "image/png"];
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ["jpg", "image/jpeg"];
  if (buf.length > 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return ["webp", "image/webp"];
  return null;
}
const mediaDir = () => path.join(dataDir(root), "media");

const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self'",
  "font-src 'self'", "img-src 'self' data:", "connect-src 'self'",
  "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "object-src 'none'",
].join("; ");

// ---- limitation de débit en mémoire (par IP) ----
const buckets = new Map();
function limited(ip, key, max) {
  const now = Date.now(), id = `${key}:${ip}`;
  const b = buckets.get(id);
  if (!b || now - b.start > 60_000) { buckets.set(id, { start: now, n: 1 }); return false; }
  b.n += 1;
  return b.n > max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.start > 60_000) buckets.delete(k); }, 60_000).unref();

const clientIp = (req) => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?").split(",")[0].trim();
const origin = (req) => `${String(req.headers["x-forwarded-proto"] || "http").split(",")[0]}://${String(req.headers["x-forwarded-host"] || req.headers.host || "localhost").split(",")[0]}`;

const zcache = new Map();
const compressible = /^(text\/|application\/(json|javascript|manifest|xml)|image\/svg)/;
function encode(req, type, body) {
  if (!compressible.test(type) || !body || body.length < 800) return [body, null];
  const ae = String(req.headers["accept-encoding"] || "");
  const enc = /\bbr\b/.test(ae) ? "br" : /\bgzip\b/.test(ae) ? "gzip" : null;
  if (!enc) return [body, null];
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  const key = enc + ":" + createHash("sha1").update(buf).digest("base64");
  let out = zcache.get(key);
  if (!out) {
    out = enc === "br" ? brotliCompressSync(buf, { params: { [zconst.BROTLI_PARAM_QUALITY]: 5 } }) : gzipSync(buf, { level: 6 });
    if (zcache.size > 200) zcache.clear();
    zcache.set(key, out);
  }
  return [out, enc];
}
function send(req, res, status, type, body, cache = "no-cache") {
  let enc = null; [body, enc] = encode(req, type, body);
  const headers = {
    "Content-Type": type,
    "Cache-Control": cache,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": CSP,
    "Vary": "Accept-Encoding",
  };
  if (enc) headers["Content-Encoding"] = enc;
  if (String(req.headers["x-forwarded-proto"] || "").split(",")[0] === "https") headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}
const html = (req, res, status, body) => send(req, res, status, "text/html; charset=utf-8", body);
const json = (req, res, status, value) => send(req, res, status, "application/json; charset=utf-8", JSON.stringify(value));

async function mapsFor(data) {
  const wanted = ["carte-nereth", "carte-nereth-axes", "capitales-nereth"];
  const archive = data.galleryArchive || [];
  const out = [];
  for (const src of wanted) {
    const item = archive.find((g) => g.src === src);
    try { await readFile(path.join(assetsDir, `${src}.webp`)); } catch { continue; }
    out.push({ src: `/assets/${src}.webp`, title: item?.title || src, caption: item?.caption || "" });
  }
  return out;
}

const routes = new Map([
  ["/beyond", (d) => pages.beyond(d)],
  ["/beyond/histoire", (d) => pages.histoire(d)],
  ["/beyond/chapitres", (d) => pages.chapitres(d)],
  ["/beyond/sagas", (d) => pages.sagas(d)],
  ["/beyond/personnages", (d) => pages.personnages(d)],
  ["/beyond/familles", (d) => pages.familles(d)],
  ["/beyond/chronologie", (d) => pages.chronologie(d)],
  ["/beyond/continuite", (d) => pages.continuite(d)],
]);

function allPaths(d, works) {
  return [...routes.keys(), "/", "/oeuvres", "/bibliotheque", "/actualites", "/a-propos", "/mentions-legales", "/confidentialite", "/beyond/nereth",
    ...works.map((w) => `/oeuvres/${w.slug}`),
    ...d.sagas.map((s) => `/beyond/sagas/${s.n}`),
    ...d.chapters.map((c) => `/beyond/chapitres/${c.n}`),
    ...d.families.map((f) => `/beyond/familles/${f.slug}`),
    ...d.people.map((p) => `/beyond/personnages/${p.slug}`)];
}

// ---------- API du Studio (protégée côté serveur) ----------
const FLOW = { draft: ["review"], review: ["draft", "validated"], validated: ["review", "published"], published: ["validated"] };
const readBody = (req, max = 65536) => new Promise((resolve, reject) => {
  let n = 0, over = false; const chunks = [];
  req.on("data", (c) => { if (over) return; n += c.length; if (n > max) { over = true; chunks.length = 0; reject(new Error("TOO_LARGE")); } else chunks.push(c); });
  req.on("end", () => { if (over) return; try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf-8")) : {}); } catch { reject(new Error("BAD_JSON")); } });
  req.on("error", reject);
});
const str = (v, max) => String(v ?? "").slice(0, max).trim();
const sameOrigin = (req) => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch { return false; } };
const secureReq = (req) => String(req.headers["x-forwarded-proto"] || "").split(",")[0] === "https";

async function studioApi(req, res, method, pathname, session, data, allWorks, store, ip) {
  const out = (status, v, extra = {}) => sendJson(req, res, status, v, extra);
  if (method !== "GET" && (!sameOrigin(req) || req.headers["x-requested-with"] !== "nev")) return out(403, { error: "FORBIDDEN" });
  if (pathname === "/api/studio/login" && method === "POST") {
    if (limited(ip, "login", 6)) return out(429, { error: "TOO_MANY_ATTEMPTS" });
    if (!studioEnabled()) return out(503, { error: "STUDIO_DISABLED" });
    let b; try { b = await readBody(req); } catch { return out(400, { error: "BAD_REQUEST" }); }
    if (!passwordOk(b.password)) { await mutate(root, () => {}, "anonyme", `Échec de connexion au Studio (${ip.replace(/\d+$/, "x")})`); return out(401, { error: "BAD_CREDENTIALS" }); }
    await mutate(root, () => {}, "admin", "Connexion au Studio");
    return out(200, { ok: true }, { "Set-Cookie": sessionCookie(makeSession(), secureReq(req)) });
  }
  if (pathname === "/api/studio/logout" && method === "POST") return out(200, { ok: true }, { "Set-Cookie": sessionCookie("", secureReq(req)) });
  if (!session) return out(401, { error: "UNAUTHORIZED" });
  let body = {};
  if (method !== "GET") { try { body = await readBody(req, pathname === "/api/studio/restore" ? 2_000_000 : pathname === "/api/studio/media" ? 7_300_000 : 65536); } catch (e) { return out(e.message === "TOO_LARGE" ? 413 : 400, { error: "BAD_REQUEST" }); } }
  const now = () => new Date().toISOString();

  if (pathname === "/api/studio/state" && method === "GET") {
    const drawn = data.chapters.filter((c) => c.drawn).length;
    return out(200, {
      statuses: STATUSES, works: allWorks, news: store.news, drafts: store.drafts, audit: store.audit.slice(0, 15),
      stats: { works: allWorks.length, byStatus: allWorks.reduce((a, w) => ({ ...a, [w.status]: (a[w.status] || 0) + 1 }), {}), characters: data.people.length, chaptersWritten: data.chapters.length, chaptersDrawn: drawn, publications: data.chapters.length, drafts: store.drafts.length, newsPublished: store.news.filter((n) => n.status === "published").length, newsDrafts: store.news.filter((n) => n.status !== "published").length },
      persistence: { dir: dataDir(root), configured: Boolean(process.env.DATA_DIR) }, media: store.media || [],
    });
  }

  if (pathname === "/api/studio/backup" && method === "GET") {
    return sendJson(req, res, 200, { app: "neV.MANGA", version: 1, exportedAt: now(), store: { works: store.works, customWorks: store.customWorks, news: store.news, drafts: store.drafts } }, { "Content-Disposition": `attachment; filename="nev-manga-sauvegarde-${now().slice(0, 10)}.json"` });
  }
  if (pathname === "/api/studio/restore" && method === "POST") {
    const st = body?.store;
    const okArr = (a, max) => Array.isArray(a) && a.length <= max;
    if (body?.app !== "neV.MANGA" || !st || typeof st.works !== "object" || Array.isArray(st.works) || !okArr(st.customWorks, 200) || !okArr(st.news, 500) || !okArr(st.drafts, 500)) return out(400, { error: "BAD_BACKUP" });
    await replaceAll(root, { works: st.works, customWorks: st.customWorks, news: st.news, drafts: st.drafts });
    return out(200, { ok: true });
  }

  let m;
  if (pathname === "/api/studio/audit" && method === "GET") return out(200, { audit: store.audit });
  if (pathname === "/api/studio/media" && method === "POST") {
    if ((store.media || []).length >= 300) return out(400, { error: "LIMIT" });
    const b64 = String(body.data || "").replace(/^data:[^,]*,/, "");
    if (!/^[A-Za-z0-9+/=\r\n]+$/.test(b64)) return out(400, { error: "BAD_FILE" });
    const buf = Buffer.from(b64, "base64");
    if (buf.length === 0 || buf.length > MEDIA_MAX) return out(413, { error: "TOO_LARGE" });
    const kind = sniffImage(buf); if (!kind) return out(415, { error: "BAD_FORMAT" });
    const id = randomBytes(8).toString("hex"), file = `${id}.${kind[0]}`;
    await mkdir(mediaDir(), { recursive: true }); await writeFile(path.join(mediaDir(), file), buf);
    const item = { id, file, url: `/media/${file}`, name: str(body.name, 120) || file, alt: str(body.alt, 300), mime: kind[1], size: buf.length, createdAt: now() };
    await mutate(root, (s) => { s.media = [item, ...(s.media || [])]; }, "admin", `Média importé : ${item.name}`);
    return out(201, { media: item });
  }
  if ((m = /^\/api\/studio\/media\/([a-f0-9]{16})$/.exec(pathname)) && (method === "PUT" || method === "DELETE")) {
    const it = (store.media || []).find((x) => x.id === m[1]); if (!it) return out(404, { error: "NOT_FOUND" });
    if (method === "DELETE") {
      const users = allWorks.filter((w) => w.cover === it.url);
      if (users.length) return out(409, { error: "IN_USE", works: users.map((w) => w.title) });
      await mutate(root, (s) => { s.media = s.media.filter((x) => x.id !== it.id); }, "admin", `Média supprimé : ${it.name}`);
      await unlink(path.join(mediaDir(), it.file)).catch(() => {});
      return out(200, { ok: true });
    }
    await mutate(root, (s) => { const x = s.media.find((y) => y.id === it.id); if (body.alt !== undefined) x.alt = str(body.alt, 300); if (body.name !== undefined && str(body.name, 120)) x.name = str(body.name, 120); }, "admin", `Média modifié : ${it.name}`);
    return out(200, { ok: true });
  }

  if (pathname === "/api/studio/works" && method === "POST") {
    const title = str(body.title, 80); if (title.length < 2) return out(400, { error: "TITLE_REQUIRED" });
    const status = STATUSES[body.status] ? body.status : "conception";
    const w = await mutate(root, (s) => {
      const slug = newSlug(title, new Set(allWorks.map((x) => x.slug)));
      const work = { slug, title, tagline: null, summary: str(body.summary, 2000) || null, genre: str(body.genre, 120) || null, status, visible: false, featured: false, order: Math.max(0, ...allWorks.map((x) => x.order || 0)) + 1, space: null, modules: [], cover: null, createdAt: now(), updatedAt: now() };
      s.customWorks.push(work); return work;
    }, "admin", `Œuvre créée : ${title}`);
    return out(201, { work: w });
  }
  if ((m = /^\/api\/studio\/works\/([a-z0-9-]{1,80})$/.exec(pathname)) && method === "PUT") {
    const w = allWorks.find((x) => x.slug === m[1]); if (!w) return out(404, { error: "NOT_FOUND" });
    const patch = {};
    if (body.status !== undefined) { if (!STATUSES[body.status]) return out(400, { error: "BAD_STATUS" }); patch.status = body.status; }
    if (body.visible !== undefined) patch.visible = Boolean(body.visible);
    if (body.featured !== undefined) patch.featured = Boolean(body.featured);
    if (body.order !== undefined) { const o = Number(body.order); if (!Number.isFinite(o)) return out(400, { error: "BAD_ORDER" }); patch.order = Math.round(o); }
    for (const [k, max] of [["summary", 2000], ["genre", 120], ["tagline", 200]]) if (body[k] !== undefined) patch[k] = str(body[k], max) || null;
    if (body.accent !== undefined) { if (!/^#[0-9a-f]{6}$/i.test(String(body.accent))) return out(400, { error: "BAD_COLOR" }); patch.accent = String(body.accent).toLowerCase(); }
    if (body.cover !== undefined) {
      if (body.cover === "" || body.cover === null) patch.cover = null;
      else {
        const cv = String(body.cover);
        const okMedia = /^\/media\/[a-f0-9]{16}\.(png|jpg|webp)$/.test(cv) && (store.media || []).some((x) => x.url === cv);
        let okAsset = false; if (/^\/assets\/[A-Za-z0-9._-]{1,80}\.webp$/.test(cv)) { try { await stat(path.join(assetsDir, cv.slice(8))); okAsset = true; } catch { /* absent */ } }
        if (!okMedia && !okAsset) return out(400, { error: "BAD_COVER" });
        patch.cover = cv;
      }
    }
    if (body.title !== undefined && str(body.title, 80).length >= 2) patch.title = str(body.title, 80);
    patch.updatedAt = now();
    if (patch.status === "publication" && !w.publishedAt) patch.publishedAt = now();
    await mutate(root, (s) => {
      const apply = (slug, pt) => { const c = s.customWorks.find((x) => x.slug === slug); if (c) Object.assign(c, pt); else s.works[slug] = { ...(s.works[slug] || {}), ...pt }; };
      if (patch.featured) for (const o of allWorks) if (o.slug !== w.slug && o.featured) apply(o.slug, { featured: false });
      apply(w.slug, patch);
    }, "admin", `Œuvre modifiée : ${w.title} (${Object.keys(patch).filter((k) => k !== "updatedAt").join(", ")})`);
    return out(200, { ok: true });
  }
  if (pathname === "/api/studio/news" && method === "POST") {
    const title = str(body.title, 140); if (title.length < 2) return out(400, { error: "TITLE_REQUIRED" });
    if (store.news.length >= 500) return out(400, { error: "LIMIT" });
    const n = await mutate(root, (s) => { const item = { id: newId(), title, body: str(body.body, 5000), work: allWorks.some((x) => x.slug === body.work) ? body.work : null, status: "draft", createdAt: now(), updatedAt: now(), publishedAt: null, history: [{ at: now(), to: "draft" }] }; s.news.unshift(item); return item; }, "admin", `Actualité créée : ${title}`);
    return out(201, { news: n });
  }
  if ((m = /^\/api\/studio\/news\/([a-z0-9]{1,16})$/.exec(pathname)) && (method === "PUT" || method === "DELETE")) {
    if (!store.news.some((n) => n.id === m[1])) return out(404, { error: "NOT_FOUND" });
    try { await mutate(root, (s) => {
      const i = s.news.findIndex((n) => n.id === m[1]);
      if (method === "DELETE") { s.news.splice(i, 1); return; }
      const n = s.news[i];
      if (body.title !== undefined && str(body.title, 140).length >= 2) n.title = str(body.title, 140);
      if (body.body !== undefined) n.body = str(body.body, 5000);
      if (body.work !== undefined) n.work = allWorks.some((x) => x.slug === body.work) ? body.work : null;
      if (body.status !== undefined && body.status !== n.status) {
        if (!(FLOW[n.status] || []).includes(body.status)) throw Object.assign(new Error("BAD_TRANSITION"), { http: 409 });
        n.history = [...(n.history || []), { at: now(), from: n.status, to: body.status }].slice(-30);
        n.status = body.status; n.publishedAt = n.status === "published" ? now() : null;
      }
      n.updatedAt = now();
    }, "admin", method === "DELETE" ? "Actualité supprimée" : "Actualité modifiée"); } catch (e) { if (e.http) return out(e.http, { error: e.message }); throw e; }
    return out(200, { ok: true });
  }
  if (pathname === "/api/studio/drafts" && method === "POST") {
    if (store.drafts.length >= 500) return out(400, { error: "LIMIT" });
    const d = await mutate(root, (s) => { const item = { id: newId(), title: str(body.title, 140) || "Sans titre", category: str(body.category, 40) || "Note", body: str(body.body, 20000), createdAt: now(), updatedAt: now() }; s.drafts.unshift(item); return item; });
    return out(201, { draft: d });
  }
  if ((m = /^\/api\/studio\/drafts\/([a-z0-9]{1,16})$/.exec(pathname)) && (method === "PUT" || method === "DELETE")) {
    if (!store.drafts.some((x) => x.id === m[1])) return out(404, { error: "NOT_FOUND" });
    await mutate(root, (s) => {
      const i = s.drafts.findIndex((x) => x.id === m[1]);
      if (method === "DELETE") { s.drafts.splice(i, 1); return; }
      const d = s.drafts[i];
      if (body.title !== undefined) d.title = str(body.title, 140) || "Sans titre";
      if (body.category !== undefined) d.category = str(body.category, 40) || "Note";
      if (body.body !== undefined) d.body = str(body.body, 20000);
      d.updatedAt = now();
    }, "admin", method === "DELETE" ? "Brouillon supprimé" : "");
    return out(200, { ok: true, updatedAt: now() });
  }
  return out(404, { error: "NOT_FOUND" });
}
function sendJson(req, res, status, value, extra = {}) {
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Content-Security-Policy": CSP, ...extra };
  res.writeHead(status, headers); res.end(req.method === "HEAD" ? undefined : JSON.stringify(value));
}

const server = createServer(async (req, res) => {
  const method = req.method || "GET";
  const isApiWrite = (req.url || "").startsWith("/api/studio/");
  if (method !== "GET" && method !== "HEAD" && !(isApiWrite && ["POST", "PUT", "DELETE"].includes(method))) return json(req, res, 405, { error: "METHOD_NOT_ALLOWED" });
  if ((req.url || "").length > 2000) return json(req, res, 414, { error: "URI_TOO_LONG" });
  const url = new URL(req.url || "/", "http://localhost");
  let pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const ip = clientIp(req);

  try {
    if (pathname === "/api/health") return json(req, res, 200, { status: "ok", service: "neV.MANGA" });
    if (limited(ip, "all", 240)) { res.setHeader?.("Retry-After", "60"); return json(req, res, 429, { error: "TOO_MANY_REQUESTS" }); }

    if (clientFiles[pathname]) {
      const [file, type] = clientFiles[pathname];
      return send(req, res, 200, type, await readFile(path.join(root, file)), "public, max-age=300");
    }
    if (pathname.startsWith("/media/")) {
      const name = pathname.slice(7);
      const ext = /^[a-f0-9]{16}\.(png|jpg|webp)$/.exec(name)?.[1];
      if (ext) { try { return send(req, res, 200, { png: "image/png", jpg: "image/jpeg", webp: "image/webp" }[ext], await readFile(path.join(mediaDir(), name)), "public, max-age=86400"); } catch { /* absent */ } }
      return html(req, res, 404, pages.notFound(await loadData(root)));
    }
    if (pathname.startsWith("/fonts/") && pathname.endsWith(".woff2")) {
      const name = pathname.slice(7);
      if (/^[a-z0-9-]+\.woff2$/.test(name)) { try { return send(req, res, 200, "font/woff2", await readFile(path.join(root, "public/fonts", name)), "public, max-age=31536000, immutable"); } catch { /* absent */ } }
      return html(req, res, 404, pages.notFound(await loadData(root)));
    }
    if (pathname.startsWith("/assets/")) {
      let name = "";
      try { name = decodeURIComponent(pathname.slice(8)); } catch { /* nom invalide */ }
      const type = assetTypes[path.extname(name).toLowerCase()];
      const full = path.join(assetsDir, name);
      if (type && !name.includes("..") && !name.includes("/") && full.startsWith(assetsDir + path.sep)) {
        try { return send(req, res, 200, type, await readFile(full), "public, max-age=86400"); } catch { /* absent */ }
      }
      return html(req, res, 404, pages.notFound(await loadData(root)));
    }

    if (pathname === "/robots.txt") return send(req, res, 200, "text/plain; charset=utf-8", `User-agent: *\nAllow: /\nSitemap: ${origin(req)}/sitemap.xml\n`);

    const data = await loadData(root);
    const store = await getStore(root);
    const session = readSession(req);
    const allWorks = await loadWorks(root, data, { all: true });
    const works = allWorks.filter((w) => w.visible !== false && w.status !== "archive");
    setFooterWorks(works);

    if (pathname.startsWith("/api/studio/")) return studioApi(req, res, method, pathname, session, data, allWorks, store, ip);

    if (pathname === "/works.css") return send(req, res, 200, "text/css; charset=utf-8", allWorks.filter((w) => /^#[0-9a-f]{6}$/i.test(w.accent || "")).map((w) => `.w-${w.slug}{--acc:${w.accent}}\n.panels .panel.w-${w.slug},.work-hero.w-${w.slug}{view-transition-name:wk-${w.slug}}`).join("\n"), "no-cache");
    if (pathname === "/a-propos") return html(req, res, 200, platform.apropos(data, works));
    if (pathname === "/") return html(req, res, 200, platform.home(data, works, store));
    if (pathname === "/oeuvres") return html(req, res, 200, platform.catalogue(data, works, url.searchParams));
    if (pathname === "/bibliotheque") return html(req, res, 200, platform.bibliotheque(data, works, store, url.searchParams));
    if (pathname === "/actualites") return html(req, res, 200, platform.actualites(data, works, store));
    if (pathname === "/mentions-legales") return html(req, res, 200, platform.legal("mentions"));
    if (pathname === "/confidentialite") return html(req, res, 200, platform.legal("confidentialite"));
    if (pathname === "/studio") return send(req, res, 200, "text/html; charset=utf-8", platform.studio(Boolean(session), studioEnabled()), "no-store");
    let wm = /^\/oeuvres\/([a-z0-9-]{1,80})$/.exec(pathname);
    if (wm) {
      const list = session && url.searchParams.get("preview") ? allWorks : works;
      const page = platform.oeuvre(data, list, store, wm[1]);
      if (page) return html(req, res, 200, page);
    }
    if (pathname === "/api/content") return json(req, res, 200, { project: data.project, characters: data.characters, secondaryCharacters: data.secondaryCharacters, states: data.states, sagas: data.sagas, arcs: data.arcs, families: data.families.map(({ photo, members, ...f }) => ({ ...f, members: members.map((m) => m.label) })), principles: data.principles, world: data.world });
    if (pathname === "/api/search") {
      if (limited(ip, "search", 60)) return json(req, res, 429, { error: "TOO_MANY_REQUESTS" });
      return json(req, res, 200, { results: search(data, (url.searchParams.get("q") || "").slice(0, 60)) });
    }
    if (pathname === "/sitemap.xml") {
      const o = origin(req);
      return send(req, res, 200, "application/xml; charset=utf-8", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths(data, works).map((p) => `  <url><loc>${o}${p === "/" ? "/" : p}</loc></url>`).join("\n")}\n</urlset>\n`);
    }

    if (pathname === "/beyond/nereth") return html(req, res, 200, pages.nereth(data, await mapsFor(data)));
    const route = routes.get(pathname);
    if (route) return html(req, res, 200, route(data, url.searchParams));
    let m = /^\/beyond\/sagas\/(\d{1,2})$/.exec(pathname);
    if (m) { const page = pages.saga(data, Number(m[1])); if (page) return html(req, res, 200, page); }
    m = /^\/beyond\/chapitres\/(\d{1,3})$/.exec(pathname);
    if (m) { const page = pages.chapitre(data, Number(m[1])); if (page) return html(req, res, 200, page); }
    m = /^\/beyond\/familles\/([a-z0-9-]{1,40})$/.exec(pathname);
    if (m) { const page = pages.famille(data, m[1]); if (page) return html(req, res, 200, page); }
    m = /^\/beyond\/personnages\/([a-z0-9-]{1,80})$/.exec(pathname);
    if (m) { const page = pages.personnage(data, m[1]); if (page) return html(req, res, 200, page); }
    return html(req, res, 404, pages.notFound(data));
  } catch (error) {
    console.error("neV.MANGA server error:", error?.name || "Error", error?.message || "");
    return json(req, res, 500, { error: "SERVER_ERROR" });
  }
});

server.listen(port, "0.0.0.0", () => console.log(`neV.MANGA server listening on port ${port}`));
