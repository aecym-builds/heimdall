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

// ---------- Claude MCP + OAuth layer ----------
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const randomToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)).buffer);
async function sha256hex(s) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function pkceChallenge(verifier) {
  return b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function ensureOauthTables(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS oauth_clients (client_id TEXT PRIMARY KEY, redirect_uris TEXT, created_at INTEGER)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS oauth_codes (code TEXT PRIMARY KEY, client_id TEXT, redirect_uri TEXT, challenge TEXT, expires_at INTEGER)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS oauth_tokens (token_hash TEXT PRIMARY KEY, kind TEXT, client_id TEXT, expires_at INTEGER)").run();
}

async function enqueueAndWait(env, ai, cmd, params) {
  const rl = await rateLimit(env, ai);
  if (!rl.ok) return { error: `rate limit ${rl.limit}/min for ${ai}` };
  const id = newId();
  await env.DB.prepare("INSERT INTO commands (id, ai, cmd, params, status, created_at) VALUES (?, ?, ?, ?, 'pending', ?)")
    .bind(id, ai, cmd, JSON.stringify(params ?? {}), now()).run();
  const deadline = now() + 25000;
  while (now() < deadline) {
    await new Promise((r) => setTimeout(r, 500));
    const row = await env.DB.prepare("SELECT status, ok, result, error FROM commands WHERE id=?").bind(id).first();
    if (row && row.status === "done") {
      let result = null;
      try { result = row.result == null ? null : JSON.parse(row.result); } catch (_) { result = row.result; }
      return { ok: row.ok === 1, result, error: row.error };
    }
    if (row && row.status === "expired") break;
  }
  return { error: "phone did not respond, bridge may be OFF" };
}

const MCP_TOOLS = [
  { name: "phone_health", description: "Check phone bridge health: accessibility, relay, current app", inputSchema: { type: "object", properties: {} }, cmd: "health" },
  { name: "phone_tree", description: "Read current screen UI tree (text, ids, bounds)", inputSchema: { type: "object", properties: {} }, cmd: "tree" },
  { name: "phone_tap", description: "Tap by visible text or x,y coordinates", inputSchema: { type: "object", properties: { text: { type: "string" }, x: { type: "number" }, y: { type: "number" } } }, cmd: "tap" },
  { name: "phone_swipe", description: "Swipe from start [x,y] to end [x,y]", inputSchema: { type: "object", properties: { start: { type: "array", items: { type: "number" } }, end: { type: "array", items: { type: "number" } }, duration: { type: "number" } }, required: ["start", "end"] }, cmd: "swipe" },
  { name: "phone_screenshot", description: "Take a screenshot of the phone screen", inputSchema: { type: "object", properties: {} }, cmd: "screenshot" },
  { name: "phone_back", description: "Press Android Back", inputSchema: { type: "object", properties: {} }, cmd: "back" },
  { name: "phone_home", description: "Press Android Home", inputSchema: { type: "object", properties: {} }, cmd: "home" },
  { name: "phone_set_text", description: "Type text into the focused field", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] }, cmd: "set_text" },
  { name: "phone_scroll", description: "Scroll the current screen (direction up/down)", inputSchema: { type: "object", properties: { direction: { type: "string" } } }, cmd: "scroll" },
];

function findBase64Image(v) {
  if (typeof v === "string" && v.length > 500 && /^[A-Za-z0-9+/=\s]+$/.test(v)) return v.replace(/\s/g, "");
  if (v && typeof v === "object") {
    for (const k of ["base64", "image", "png", "data", "screenshot"]) {
      const f = findBase64Image(v[k]);
      if (f) return f;
    }
  }
  return null;
}

async function mcpAuthorized(request, env) {
  const key = request.headers.get("x-api-key") || "";
  if (key && env.CLAUDE_KEY && timingSafeEqual(key, env.CLAUDE_KEY)) return true;
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  await ensureOauthTables(env);
  const row = await env.DB.prepare("SELECT expires_at FROM oauth_tokens WHERE token_hash=? AND kind='access'")
    .bind(await sha256hex(auth.slice(7))).first();
  return Boolean(row && row.expires_at > now());
}

async function handleMcp(request, env, origin) {
  if (request.method === "GET") return err("method not allowed", 405);
  if (request.method !== "POST") return err("method not allowed", 405);
  if (!(await mcpAuthorized(request, env))) {
    return json({ ok: false, error: "unauthorized" }, 401, {
      "www-authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource"`,
    });
  }
  let rpc;
  try { rpc = await request.json(); } catch (_) { return err("invalid JSON-RPC"); }
  const reply = (result) => json({ jsonrpc: "2.0", id: rpc.id ?? null, result });
  const rpcErr = (code, message) => json({ jsonrpc: "2.0", id: rpc.id ?? null, error: { code, message } });
  switch (rpc.method) {
    case "initialize":
      return reply({
        protocolVersion: rpc.params?.protocolVersion || "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "phone-bridge", version: "1.0.0" },
      });
    case "notifications/initialized":
    case "notifications/cancelled":
      return new Response(null, { status: 202 });
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: MCP_TOOLS.map(({ cmd, ...t }) => t) });
    case "tools/call": {
      const tool = MCP_TOOLS.find((t) => t.name === rpc.params?.name);
      if (!tool) return rpcErr(-32602, "unknown tool: " + rpc.params?.name);
      const out = await enqueueAndWait(env, "claude", tool.cmd, rpc.params?.arguments ?? {});
      if (out.error) return reply({ content: [{ type: "text", text: out.error }], isError: true });
      if (tool.cmd === "screenshot") {
        const img = findBase64Image(out.result);
        if (img) return reply({ content: [{ type: "image", data: img, mimeType: "image/png" }] });
        return reply({ content: [{ type: "text", text: "screenshot taken but no base64 image in result: " + JSON.stringify(out.result).slice(0, 500) }] });
      }
      return reply({ content: [{ type: "text", text: JSON.stringify(out.result) }], isError: !out.ok });
    }
    default:
      return rpcErr(-32601, "method not found: " + rpc.method);
  }
}

async function handleOauth(request, env, url, path) {
  const origin = url.origin;
  if (path === "/.well-known/oauth-protected-resource" || path === "/.well-known/oauth-protected-resource/mcp") {
    return json({ resource: origin + "/mcp", authorization_servers: [origin] });
  }
  if (path === "/.well-known/oauth-authorization-server") {
    return json({
      issuer: origin,
      authorization_endpoint: origin + "/oauth/authorize",
      token_endpoint: origin + "/oauth/token",
      registration_endpoint: origin + "/oauth/register",
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
    });
  }
  await ensureOauthTables(env);
  if (path === "/oauth/register" && request.method === "POST") {
    let body = {};
    try { body = await request.json(); } catch (_) {}
    const uris = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
    const clientId = randomToken();
    await env.DB.prepare("INSERT INTO oauth_clients (client_id, redirect_uris, created_at) VALUES (?, ?, ?)")
      .bind(clientId, JSON.stringify(uris), now()).run();
    return json({ client_id: clientId, redirect_uris: uris, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" }, 201);
  }
  if (path === "/oauth/authorize" && request.method === "GET") {
    const q = url.searchParams;
    const client = await env.DB.prepare("SELECT redirect_uris FROM oauth_clients WHERE client_id=?").bind(q.get("client_id") || "").first();
    const uris = client ? JSON.parse(client.redirect_uris || "[]") : [];
    if (!client || !uris.includes(q.get("redirect_uri")) || q.get("code_challenge_method") !== "S256" || !q.get("code_challenge")) {
      return new Response("invalid authorization request", { status: 400 });
    }
    const hidden = ["client_id", "redirect_uri", "code_challenge", "code_challenge_method", "state", "response_type"]
      .map((n) => `<input type="hidden" name="${n}" value="${esc(q.get(n))}">`).join("");
    const html = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phone Bridge</title><body style="font-family:sans-serif;max-width:360px;margin:40px auto;padding:16px"><h2>Connect Claude to your phone?</h2><p>Enter owner password to approve.</p><form method="POST" action="/oauth/authorize">${hidden}<input type="password" name="password" required style="width:100%;padding:10px" placeholder="Owner password"><button style="width:100%;padding:12px;margin-top:12px">Approve</button></form></body>`;
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  if (path === "/oauth/authorize" && request.method === "POST") {
    if (!env.OWNER_PASSWORD) return new Response("OWNER_PASSWORD secret is not set. Add it in Cloudflare Worker settings, then retry.", { status: 500 });
    const form = await request.formData();
    const get = (n) => String(form.get(n) || "");
    const client = await env.DB.prepare("SELECT redirect_uris FROM oauth_clients WHERE client_id=?").bind(get("client_id")).first();
    const uris = client ? JSON.parse(client.redirect_uris || "[]") : [];
    if (!client || !uris.includes(get("redirect_uri"))) return new Response("invalid client or redirect", { status: 400 });
    if (!timingSafeEqual(get("password"), env.OWNER_PASSWORD)) return new Response("wrong password", { status: 401 });
    const code = randomToken();
    await env.DB.prepare("INSERT INTO oauth_codes (code, client_id, redirect_uri, challenge, expires_at) VALUES (?, ?, ?, ?, ?)")
      .bind(code, get("client_id"), get("redirect_uri"), get("code_challenge"), now() + 600000).run();
    const dest = new URL(get("redirect_uri"));
    dest.searchParams.set("code", code);
    if (get("state")) dest.searchParams.set("state", get("state"));
    return Response.redirect(dest.toString(), 302);
  }
  if (path === "/oauth/token" && request.method === "POST") {
    let p = {};
    const ct = request.headers.get("content-type") || "";
    if (ct.includes("application/json")) { try { p = await request.json(); } catch (_) {} }
    else { const f = await request.formData(); for (const [k, v] of f) p[k] = String(v); }
    let clientId = p.client_id || "";
    if (p.grant_type === "authorization_code") {
      const row = await env.DB.prepare("SELECT client_id, redirect_uri, challenge, expires_at FROM oauth_codes WHERE code=?").bind(p.code || "").first();
      if (!row || row.expires_at < now()) return err("invalid or expired code", 400);
      if (p.redirect_uri && p.redirect_uri !== row.redirect_uri) return err("redirect_uri mismatch", 400);
      if ((await pkceChallenge(p.code_verifier || "")) !== row.challenge) return err("PKCE verification failed", 400);
      await env.DB.prepare("DELETE FROM oauth_codes WHERE code=?").bind(p.code).run();
      clientId = row.client_id;
    } else if (p.grant_type === "refresh_token") {
      const hash = await sha256hex(p.refresh_token || "");
      const row = await env.DB.prepare("SELECT client_id, expires_at FROM oauth_tokens WHERE token_hash=? AND kind='refresh'").bind(hash).first();
      if (!row || row.expires_at < now()) return err("invalid refresh token", 400);
      await env.DB.prepare("DELETE FROM oauth_tokens WHERE token_hash=?").bind(hash).run();
      clientId = row.client_id;
    } else return err("unsupported grant_type", 400);
    const access = randomToken(), refresh = randomToken();
    await env.DB.prepare("INSERT INTO oauth_tokens (token_hash, kind, client_id, expires_at) VALUES (?, 'access', ?, ?)")
      .bind(await sha256hex(access), clientId, now() + 30 * 86400000).run();
    await env.DB.prepare("INSERT INTO oauth_tokens (token_hash, kind, client_id, expires_at) VALUES (?, 'refresh', ?, ?)")
      .bind(await sha256hex(refresh), clientId, now() + 90 * 86400000).run();
    return json({ access_token: access, token_type: "Bearer", expires_in: 30 * 86400, refresh_token: refresh });
  }
  return err("unknown oauth endpoint", 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") return json({ ok: true });

    // ---------- Claude MCP + OAuth ----------
    if (path === "/mcp") return handleMcp(request, env, url.origin);
    if (path.startsWith("/.well-known/oauth") || path.startsWith("/oauth/")) {
      return handleOauth(request, env, url, path);
    }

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
