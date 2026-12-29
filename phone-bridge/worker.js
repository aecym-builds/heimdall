/**
 * phone-bridge relay - Cloudflare Worker
 *
 * Three AIs (Doom / ChatGPT / Claude) enqueue commands; the phone polls and
 * executes them, then posts the result back. The phone never accepts an
 * inbound connection: it only makes outgoing requests.
 *
 * Storage: D1 (SQLite). The commands table doubles as the audit log.
 *
 * Secrets (set with `wrangler secret put NAME` - never commit these):
 *   DOOM_KEY, CHATGPT_KEY, CLAUDE_KEY   - one per AI, revocable alone
 *   PHONE_SECRET                        - the phone's own credential
 *
 * Optional vars (wrangler.toml [vars]):
 *   RATE_LIMIT   commands per minute per AI key (default 30)
 *   EXPIRY_MS    how long a command waits for pickup (default 60000)
 */

const AI_KEYS = ["DOOM_KEY", "CHATGPT_KEY", "CLAUDE_KEY"];
const DEFAULT_RATE_LIMIT = 30;
const DEFAULT_EXPIRY_MS = 60000;
const PICKED_STALE_MS = 120000;

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type, x-api-key, x-phone-secret",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      ...extra,
    },
  });

const err = (message, status = 400) => json({ ok: false, error: message }, status);

const now = () => Date.now();
const newId = () => crypto.randomUUID();

/** Resolve an incoming credential to an AI name, or null. */
function aiFromRequest(request, env) {
  const key = request.headers.get("x-api-key") || "";
  if (!key) return null;
  for (const name of AI_KEYS) {
    const expected = env[name];
    if (expected && timingSafeEqual(key, expected)) {
      return name.replace("_KEY", "").toLowerCase();
    }
  }
  return null;
}

function phoneOk(request, env) {
  const got = request.headers.get("x-phone-secret") || "";
  return Boolean(env.PHONE_SECRET) && timingSafeEqual(got, env.PHONE_SECRET);
}

/** Constant-time compare so keys cannot be guessed by timing. */
function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/** Expire anything the phone never picked up, plus anything it dropped. */
async function expire(env) {
  const t = now();
  const expiry = Number(env.EXPIRY_MS || DEFAULT_EXPIRY_MS);
  await env.DB.prepare(
    "UPDATE commands SET status='expired', error='expired: not picked up in " +
      expiry +
      "ms' WHERE status='pending' AND created_at < ?"
  )
    .bind(t - expiry)
    .run();
  await env.DB.prepare(
    "UPDATE commands SET status='expired', error='expired: picked up but never " +
      "returned a result' WHERE status='picked' AND picked_at < ?"
  )
    .bind(t - PICKED_STALE_MS)
    .run();
}

async function rateLimit(env, ai) {
  const limit = Number(env.RATE_LIMIT || DEFAULT_RATE_LIMIT);
  const windowStart = now() - 60000;
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS c FROM commands WHERE ai = ? AND created_at > ?"
  )
    .bind(ai, windowStart)
    .first();
  const used = row && typeof row.c === "number" ? row.c : 0;
  if (used >= limit) {
    return { ok: false, retryAfter: 60, used, limit };
  }
  return { ok: true, used, limit };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") return json({ ok: true });

    // ---------- phone side (outbound only, PHONE_SECRET) ----------
    if (path === "/poll" && request.method === "GET") {
      if (!phoneOk(request, env)) return err("bad phone secret", 401);
      await expire(env);
      const row = await env.DB.prepare(
        "SELECT id, ai, cmd, params, created_at FROM commands " +
          "WHERE status='pending' AND created_at >= ? ORDER BY created_at ASC LIMIT 1"
      )
        .bind(now() - Number(env.EXPIRY_MS || DEFAULT_EXPIRY_MS))
        .first();
      if (!row) return new Response(null, { status: 204 });
      await env.DB.prepare(
        "UPDATE commands SET status='picked', picked_at=? WHERE id=? AND status='pending'"
      )
        .bind(now(), row.id)
        .run();
      let params = {};
      try {
        params = JSON.parse(row.params || "{}");
      } catch (_) {}
      return json({ id: row.id, ai: row.ai, cmd: row.cmd, params });
    }

    if (path === "/result" && request.method === "POST") {
      if (!phoneOk(request, env)) return err("bad phone secret", 401);
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return err("invalid JSON body");
      }
      if (!body || typeof body.id !== "string") return err("id required");
      const resultText = JSON.stringify(body.result ?? null);
      const info = await env.DB.prepare(
        "UPDATE commands SET status='done', finished_at=?, ok=?, result=?, error=? " +
          "WHERE id=? AND status IN ('picked','pending')"
      )
        .bind(now(), body.ok ? 1 : 0, resultText, body.ok ? null : "phone reported failure", body.id)
        .run();
      if (!info.meta?.changes) return err("unknown or already-finished command id", 404);
      return json({ ok: true, id: body.id });
    }

    // ---------- AI side (X-API-Key) ----------
    const ai = aiFromRequest(request, env);
    if (!ai) return err("bad or missing X-API-Key", 401);

    if (path === "/command" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return err("invalid JSON body");
      }
      if (!body || typeof body.cmd !== "string" || !body.cmd.trim()) {
        return err("cmd required");
      }
      const rl = await rateLimit(env, ai);
      if (!rl.ok) {
        return json(
          { ok: false, error: `rate limit ${rl.limit}/min for ${ai}`, ...rl },
          429,
          { "retry-after": "60" }
        );
      }
      const id = newId();
      const params = JSON.stringify(body.params ?? {});
      const createdAt = now();
      await env.DB.prepare(
        "INSERT INTO commands (id, ai, cmd, params, status, created_at) " +
          "VALUES (?, ?, ?, ?, 'pending', ?)"
      )
        .bind(id, ai, body.cmd.trim(), params, createdAt)
        .run();
      return json(
        {
          ok: true,
          id,
          ai,
          cmd: body.cmd.trim(),
          expiresAt: createdAt + Number(env.EXPIRY_MS || DEFAULT_EXPIRY_MS),
          rate: rl,
        },
        202
      );
    }

    if (path.startsWith("/result/") && request.method === "GET") {
      // Expiry must be visible even when the phone is offline and therefore
      // never polls - otherwise a dead command reads as "pending" forever.
      await expire(env);
      const id = decodeURIComponent(path.slice("/result/".length));
      const row = await env.DB.prepare(
        "SELECT id, ai, cmd, status, created_at, picked_at, finished_at, ok, result, error " +
          "FROM commands WHERE id=?"
      )
        .bind(id)
        .first();
      if (!row) return err("unknown command id", 404);
      let result = null;
      try {
        result = row.result == null ? null : JSON.parse(row.result);
      } catch (_) {
        result = row.result;
      }
      return json({
        ok: true,
        id: row.id,
        ai: row.ai,
        cmd: row.cmd,
        status: row.status,
        createdAt: row.created_at,
        pickedAt: row.picked_at,
        finishedAt: row.finished_at,
        succeeded: row.ok === null ? null : row.ok === 1,
        result,
        error: row.error,
      });
    }

    if (path === "/log" && request.method === "GET") {
      const rows = await env.DB.prepare(
        "SELECT id, ai, cmd, status, created_at, picked_at, finished_at, ok, error " +
          "FROM commands ORDER BY created_at DESC LIMIT ?"
      )
        .bind(Math.min(Number(url.searchParams.get("limit") || 50), 200))
        .all();
      return json({ ok: true, count: rows.results.length, commands: rows.results });
    }

    if (path === "/health" && request.method === "GET") {
      return json({ ok: true, service: "phone-bridge", now: now() });
    }

    return err(`unknown endpoint: ${request.method} ${path}`, 404);
  },
};
