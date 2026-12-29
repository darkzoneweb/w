// سيرفر دار الهدايا (Railway) — يشغّل كود worker.js
import http from "node:http";
import { gzipSync } from "node:zlib";
import { createHash, webcrypto } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import worker from "./worker.js";

globalThis.crypto ??= webcrypto; // Node 18 ما فيه crypto جاهز

// ===== التخزين: ملف لكل دار ولكل هدية. في Railway لازم Volume وإلا تنمسح مع كل تحديث =====
const { PORT = 3000, RAILWAY_ENVIRONMENT, RAILWAY_VOLUME_MOUNT_PATH } = process.env;
const DIR = RAILWAY_VOLUME_MOUNT_PATH || "./data";
const DURABLE = !RAILWAY_ENVIRONMENT || !!RAILWAY_VOLUME_MOUNT_PATH;

const KEY = /^(box:|gift:[0-9a-f]{10}:)([0-9a-z]{1,40})$/; // يمنع أي مسار غريب
function file(k) {
  const m = KEY.exec(k);
  if (!m) return null;
  const dir = join(DIR, m[1] === "box:" ? "boxes" : join("gifts", m[1].slice(5, 15)));
  return { dir, path: join(dir, m[2] + ".json") };
}
const read = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { if (e.code !== "ENOENT") console.error(p, e.message); return null; } };
const GIFTS = {
  async get(k) { const f = file(k); return f ? read(f.path)?.v ?? null : null; },
  async put(k, v, o) {
    const f = file(k);
    if (!f) throw new Error("bad key");
    mkdirSync(f.dir, { recursive: true });
    writeFileSync(f.path + ".tmp", JSON.stringify({ v: JSON.parse(v), m: o?.metadata }));
    renameSync(f.path + ".tmp", f.path);
  },
  async delete(k) { const f = file(k); if (f) rmSync(f.path, { force: true }); },
  async list({ prefix }) {
    const f = file(prefix + "x");
    if (!f || !existsSync(f.dir)) return { keys: [] };
    const keys = [];
    for (const n of readdirSync(f.dir).filter((n) => n.endsWith(".json")).sort()) {
      const d = read(join(f.dir, n));
      if (d) keys.push({ name: prefix + n.slice(0, -5), metadata: d.m });
    }
    return { keys };
  },
};

mkdirSync(DIR, { recursive: true });
// نقل بيانات النسخة السابقة (db.json) إن وجدت
const OLD = join(DIR, "db.json");
if (existsSync(OLD)) {
  for (const [prefix, items] of read(OLD) || [])
    for (const [id, raw] of items) { const d = JSON.parse(raw); if (file(prefix + id)) await GIFTS.put(prefix + id, JSON.stringify(d.v), { metadata: d.m }); }
  renameSync(OLD, OLD + ".old");
}

// ===== الصفحة: تنضغط مرة وحدة، والمتصفح يحفظها (أسرع وأقل استهلاك) =====
const page = await worker.fetch(new Request("http://app/"), { GIFTS });
const PAGE = Buffer.from(await page.arrayBuffer());
const PAGE_GZ = gzipSync(PAGE);
const ETAG = 'W/"' + createHash("sha1").update(PAGE).digest("base64url") + '"';
const PAGE_HEADERS = { ...Object.fromEntries(page.headers), "cache-control": "no-cache", etag: ETAG, vary: "accept-encoding" };

// ===== حماية من الإغراق: عدد محدود من الإضافات لكل جهاز =====
const hits = new Map();
setInterval(() => hits.clear(), 10 * 60 * 1000).unref();
function flooding(req) {
  const ip = req.headers["x-real-ip"] || req.socket.remoteAddress;
  const n = (hits.get(ip) || 0) + 1;
  hits.set(ip, n);
  return n > 100;
}

const reply = (res, status, msg) => res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }).end(JSON.stringify(msg));

const server = http.createServer(async (req, res) => {
  try {
    const gz = /gzip/.test(req.headers["accept-encoding"] || "");
    const path = req.url.split("?")[0];
    if (path === "/health")
      return res.writeHead(200, { "content-type": "text/plain;charset=utf-8", "cache-control": "no-store" })
        .end(DURABLE ? "التخزين دائم ✅" : "التخزين مؤقت ⚠️ أضف Volume وإلا تنمسح الهدايا مع كل تحديث");
    if (!path.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD") return reply(res, 405, { error: "غير مسموح" });
      if (req.headers["if-none-match"] === ETAG) return res.writeHead(304, PAGE_HEADERS).end();
      return res.writeHead(200, gz ? { ...PAGE_HEADERS, "content-encoding": "gzip" } : PAGE_HEADERS).end(gz ? PAGE_GZ : PAGE);
    }
    if (req.method === "POST" && /^\/api\/box(\/[^/]+\/gift)?$/.test(path) && flooding(req)) return reply(res, 429, { error: "طلبات كثيرة، استنى شوي ⏳" });
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      if ((size += c.length) > 10000) return reply(res, 413, { error: "الرسالة طويلة" });
      chunks.push(c);
    }
    const r = await worker.fetch(new Request("http://app" + req.url, { method: req.method, headers: { "x-key": String(req.headers["x-key"] || "") }, body: size ? Buffer.concat(chunks) : undefined }), { GIFTS });
    res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) reply(res, 500, { error: "صار خطأ في السيرفر" });
  }
});
server.listen(PORT, () => {
  console.log("يشتغل على " + PORT + " — التخزين: " + DIR);
  if (!DURABLE) console.warn("⚠️ ما فيه Volume: الهدايا بتنمسح مع كل تحديث");
});
process.on("SIGTERM", () => server.close(() => process.exit(0)));
