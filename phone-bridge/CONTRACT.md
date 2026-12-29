# phone-bridge — Worker contract

Authoritative format, read from `worker.js` and `A11yService.java`, not from
memory. Verified end-to-end on device 2026-12-28 (see `LEDGER.md`).

**Base URL:** `https://<your-worker>.workers.dev`

## Credentials — two kinds, never mixed

| Caller | Header |
|---|---|
| AI → Worker | `X-API-Key: <DOOM_KEY \| CHATGPT_KEY \| CLAUDE_KEY>` |
| Phone → Worker | `X-Phone-Secret: <PHONE_SECRET>` |

Keys are compared in constant time. Each AI key is revoked alone with
`npx wrangler secret delete <NAME>`. Never print a key in chat or logs.

---

## Endpoints

### 1. `POST /command` — AI queues a command · `X-API-Key`

```jsonc
// request
{ "cmd": "tap", "params": { "text": "Refresh status" } }

// 202 response
{ "ok": true, "id": "e2220f1e-2dac-4715-aac2-c4aa0d9d9a75", "ai": "doom",
  "cmd": "tap", "expiresAt": 1798478861937,
  "rate": { "ok": true, "used": 1, "limit": 30 } }

// 429 over RATE_LIMIT/min — includes Retry-After: 60
{ "ok": false, "error": "rate limit 30/min for doom", "used": 30, "limit": 30 }

// 400 if cmd missing, 401 if the key is wrong
```

### 2. `GET /poll` — phone picks up · `X-Phone-Secret` · no request body

```jsonc
// work available → 200, FLAT object
{ "id": "e2220f1e-2dac-4715-aac2-c4aa0d9d9a75", "ai": "doom", "cmd": "tap",
  "params": { "text": "Refresh status" } }

// nothing to do → 204, empty body
```

**The phone parses only four keys: `id`, `ai`, `cmd`, `params`.**

* `cmd` falls back to `command` if `cmd` is absent.
* `params` **must be a JSON object**. If it arrives as a string the phone
  silently drops it and runs the command with no arguments.
* The response must be a flat object. A wrapper such as
  `{"command":{...}}` or a key named `commandId` leaves the phone posting
  `id:""`, which the Worker then rejects with 404 — the AI sees the command
  stuck at `pending` forever. **This is the "reached but no result" failure.**

### 3. `POST /result` — phone replies · `X-Phone-Secret`

```jsonc
{ "id": "e2220f1e-2dac-4715-aac2-c4aa0d9d9a75", "ai": "doom", "cmd": "tap",
  "ok": true,
  "result": { "ok": true, "path": "0.0.0.0.18.1",
              "bounds": [531, 2238, 879, 2352], "text": "Refresh status",
              "viewId": "", "x": 705, "y": 2295,
              "method": "action_click", "clickedLevel": 0 } }

// 200 {"ok":true,"id":"…"}
// 400 id missing · 401 bad phone secret
// 404 "unknown or already-finished command id"
//     → id wrong, or the row already left picked|pending (expired)
```

`ok` is derived by the phone as `!result.hasOwnProperty("error")`.

### 4. `GET /result/:id` — AI reads · `X-API-Key`

```jsonc
{ "ok": true, "id": "…", "ai": "doom", "cmd": "tap",
  "status": "pending | picked | done | expired",
  "createdAt": 1798478861937, "pickedAt": 1798478863687,
  "finishedAt": 1798478863829,
  "succeeded": true, "result": { … }, "error": null }
```

### 5. `GET /log?limit=50` — audit trail · `X-API-Key`

Every command is stored with AI, command, timestamps and result.

```jsonc
{ "ok": true, "count": 1, "commands": [
  { "id": "…", "ai": "doom", "cmd": "tap", "params": "{\"text\":\"…\"}",
    "status": "done", "created_at": …, "picked_at": …,
    "finished_at": …, "ok": 1, "error": null } ] }
```

### 6. `GET /health` — no auth

`{"ok":true,"service":"phone-bridge","now":1798478861937}`

---

## Command vocabulary

`health`, `tree`, `tap`, `swipe`, `pinch`, `scroll`, `set_text`,
`wait_node`, `screenshot`, `back`, `home`, `recents`

| cmd | params |
|---|---|
| `tap` | `{"text":"…"}` \| `{"viewId":"…"}` \| `{"x":540,"y":1200}` |
| `swipe` | `{"start":[x,y],"end":[x,y],"duration":600}` (also `x1,y1,x2,y2`) |
| `pinch` | `{"cx":540,"cy":1200,"startSpan":200,"endSpan":600,"axis":"horizontal"}` |
| `scroll` | `{"direction":"forward"\|"back"}` |
| `set_text` | `{"text":"…"}` |
| `wait_node` | `{"text":"…"\|"viewId":"…","timeout":5000}` — capped at 60000 ms |
| `screenshot` | none — returns `{"mime":"image/png","base64":"…"}` |

---

## Limits

* **Expiry** — `EXPIRY_MS` (default 60 000 ms) for a command the phone has
  not picked up. Reaped on `/poll` **and** on `/result/:id`, so a command
  reads `expired` even if the phone is offline.
* **Picked stale** — a picked command that never returns is reaped after
  **120 000 ms**. A command must therefore finish within 2 minutes.
* **Rate limit** — `RATE_LIMIT` commands/minute per AI key (default 30).

---

## Diagnosing "command reached, but no result"

Run these in order.

**A. Did the phone manage to POST at all?**

```bash
curl -s -H "X-Bridge-Token: <loopback token>" http://127.0.0.1:39218/relay
```

* non-empty `lastError` → the phone failed to send. Known real value:
  `Cleartext HTTP traffic to 127.0.0.1 not permitted` (fixed in v3 by
  `res/xml/network_security_config.xml`, which permits cleartext to
  loopback only).
* empty `lastError` with `lastAt > 0` → it sent; look at the Worker.

**B. Did the Worker accept it?**

```bash
curl -s "https://<worker>/log" -H "X-API-Key: $DOOM_KEY"
```

* status stuck `pending` → the phone never posted, or posted `id:""` because
  its `/poll` response shape did not match §2.
* status `done` → it worked; the AI is reading a different id.

**C. Did it time out?** status `expired` with
`expired: picked up but never returned a result` → the command ran longer
than 120 s.
