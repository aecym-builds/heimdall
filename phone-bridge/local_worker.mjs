/**
 * Local stand-in for the Cloudflare Worker + D1, so the relay can be tested
 * end to end without a Cloudflare account.
 *
 * It runs the REAL worker.js. Only the D1 binding is emulated: prepare()
 * pattern-matches the exact SQL statements worker.js issues.
 *
 *   node local_worker.mjs            # listens on 127.0.0.1:8787
 */
import http from "node:http";
import worker from "./worker.js";

const PORT = Number(process.env.PORT || 8787);

// --- in-memory "D1" -------------------------------------------------------
const rows = new Map();

function prepare(sql) {
  let binds = [];
  const api = {
    bind(...a) {
      binds = a;
      return api;
    },
    async run() {
      if (sql.includes("INSERT INTO commands")) {
        const [id, ai, cmd, params, created_at] = binds;
        rows.set(id, {
          id, ai, cmd, params,
          status: "pending", created_at,
          picked_at: null, finished_at: null, ok: null, result: null, error: null,
        });
        return { meta: { changes: 1 } };
      }
      if (sql.includes("status='expired'") && sql.includes("created_at <")) {
        const [t] = binds;
        let n = 0;
        for (const r of rows.values()) {
          if (r.status === "pending" && r.created_at < t) { r.status = "expired"; r.error = "expired: not picked up"; n++; }
        }
        return { meta: { changes: n } };
      }
      if (sql.includes("status='expired'") && sql.includes("picked_at <")) {
        const [t] = binds;
        let n = 0;
        for (const r of rows.values()) {
          if (r.status === "picked" && r.picked_at < t) { r.status = "expired"; r.error = "expired: stale"; n++; }
        }
        return { meta: { changes: n } };
      }
      if (sql.includes("SET status='picked'")) {
        const [picked_at, id] = binds;
        const r = rows.get(id);
        if (r && r.status === "pending") { r.status = "picked"; r.picked_at = picked_at; return { meta: { changes: 1 } }; }
        return { meta: { changes: 0 } };
      }
      if (sql.includes("SET status='done'")) {
        const [finished_at, ok, result, error, id] = binds;
        const r = rows.get(id);
        if (r && (r.status === "picked" || r.status === "pending")) {
          Object.assign(r, { status: "done", finished_at, ok, result, error });
          return { meta: { changes: 1 } };
        }
        return { meta: { changes: 0 } };
      }
      throw new Error("fake D1: unhandled run() SQL: " + sql.slice(0, 120));
    },
    async first() {
      if (sql.includes("COUNT(*)")) {
        const [ai, since] = binds;
        let c = 0;
        for (const r of rows.values()) if (r.ai === ai && r.created_at > since) c++;
        return { c };
      }
      if (sql.includes("status='pending' AND created_at >=")) {
        const [since] = binds;
        const list = [...rows.values()]
          .filter((r) => r.status === "pending" && r.created_at >= since)
          .sort((a, b) => a.created_at - b.created_at);
        return list[0] || null;
      }
      if (sql.includes("FROM commands WHERE id=?")) {
        const [id] = binds;
        return rows.get(id) || null;
      }
      throw new Error("fake D1: unhandled first() SQL: " + sql.slice(0, 120));
    },
    async all() {
      if (sql.includes("ORDER BY created_at DESC")) {
        const [limit] = binds;
        const list = [...rows.values()].sort((a, b) => b.created_at - a.created_at).slice(0, limit);
        return { results: list };
      }
      throw new Error("fake D1: unhandled all() SQL: " + sql.slice(0, 120));
    },
  };
  return api;
}

// --- secrets: taken from the environment when provided (the test harness
//     passes them in-memory), otherwise generated. Never printed, never written
//     to disk.
const rand = (n) => [...crypto.getRandomValues(new Uint8Array(n))]
  .map((b) => b.toString(16).padStart(2, "0")).join("");

const env = {
  DB: { prepare },
  DOOM_KEY: process.env.DOOM_KEY || rand(24),
  CHATGPT_KEY: process.env.CHATGPT_KEY || rand(24),
  CLAUDE_KEY: process.env.CLAUDE_KEY || rand(24),
  PHONE_SECRET: process.env.PHONE_SECRET || rand(24),
  RATE_LIMIT: process.env.RATE_LIMIT || "30",
  EXPIRY_MS: process.env.EXPIRY_MS || "60000",
};

const server = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  const init = { method: req.method, headers: { ...req.headers } };
  if (body.length) init.body = body;
  try {
    const response = await worker.fetch(
      new Request(`http://127.0.0.1:${PORT}${req.url}`, init),
      env
    );
    const buf = Buffer.from(await response.arrayBuffer());
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(buf);
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: String(e) }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  // Deliberately does not print any key.
  console.log(`local worker emulation on http://127.0.0.1:${PORT}`);
  console.log(`DOOM_KEY set: ${env.DOOM_KEY.length > 0}`);
});
