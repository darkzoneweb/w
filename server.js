// سيرفر دار الهدايا (Railway) — يشغّل كود worker.js
import http from "node:http";
import { gzipSync } from "node:zlib";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { webcrypto } from "node:crypto";
import worker from "./worker.js";

globalThis.crypto ??= webcrypto; // Node 18 ما فيه crypto جاهز
const { UPSTASH_REDIS_REST_URL: URL_, UPSTASH_REDIS_REST_TOKEN: TOKEN, PORT = 3000 } = process.env;
// التخزين: ملف على القرص (في Railway أضف Volume للخدمة عشان ما تضيع الهدايا)
const DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH || "./data";
const FILE = join(DIR, "db.json");
let memory = new Map();
if (!URL_) {
  mkdirSync(DIR, { recursive: true });
  if (existsSync(FILE)) memory = new Map(JSON.parse(readFileSync(FILE, "utf8")).map(([k, v]) => [k, new Map(v)]));
  if (process.env.RAILWAY_ENVIRONMENT && !process.env.RAILWAY_VOLUME_MOUNT_PATH)
    console.warn("⚠️ ما فيه Volume: الهدايا بتنمسح مع كل تحديث");
}
function persist() {
  writeFileSync(FILE + ".tmp", JSON.stringify([...memory].map(([k, v]) => [k, [...v]])));
  renameSync(FILE + ".tmp", FILE);
}

async function redis(...cmd) {
  if (!URL_) {
    const [op, key, field, val] = cmd;
    let h = memory.get(key);
    if (op === "HSET") { if (!h) memory.set(key, (h = new Map())); h.set(field, val); persist(); return 1; }
    if (op === "HGET") return h?.get(field) ?? null;
    if (op === "HDEL") { if (h?.delete(field)) persist(); return 1; }
    return h ? [...h].flat() : [];
  }
  const r = await fetch(URL_, { method: "POST", headers: { authorization: "Bearer " + TOKEN }, body: JSON.stringify(cmd) });
  const d = await r.json();
  if (!r.ok || d.error) throw new Error(d.error || r.status);
  return d.result;
}

const split = (k) => [k.slice(0, k.lastIndexOf(":") + 1), k.slice(k.lastIndexOf(":") + 1)];
const GIFTS = {
  async get(k) { const v = await redis("HGET", ...split(k)); return v ? JSON.parse(v).v : null; },
  async put(k, v, o) { await redis("HSET", ...split(k), JSON.stringify({ v: JSON.parse(v), m: o?.metadata })); },
  async delete(k) { await redis("HDEL", ...split(k)); },
  async list({ prefix }) {
    const a = await redis("HGETALL", prefix) || [];
    const keys = [];
    for (let i = 0; i < a.length; i += 2) keys.push({ name: prefix + a[i], metadata: JSON.parse(a[i + 1]).m });
    return { keys: keys.sort((x, y) => (x.name < y.name ? -1 : 1)) };
  },
};

http.createServer(async (req, res) => {
  try {
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      if ((size += c.length) > 10000) { res.writeHead(413).end(); return; }
      chunks.push(c);
    }
    const r = await worker.fetch(new Request("http://app" + req.url, { method: req.method, headers: req.headers, body: size ? Buffer.concat(chunks) : undefined }), { GIFTS });
    let body = Buffer.from(await r.arrayBuffer());
    const headers = Object.fromEntries(r.headers);
    if (/gzip/.test(req.headers["accept-encoding"] || "")) { body = gzipSync(body); headers["content-encoding"] = "gzip"; }
    res.writeHead(r.status, headers).end(body);
  } catch (e) {
    console.error(e);
    res.writeHead(500, { "content-type": "application/json" }).end('{"error":"صار خطأ في السيرفر"}');
  }
}).listen(PORT, () => console.log("يشتغل على " + PORT + (URL_ ? "" : " — التخزين: " + FILE)));
