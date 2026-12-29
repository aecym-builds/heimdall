# phone-bridge — Cloudflare Worker relay

Relays commands between three AIs (**Doom**, **ChatGPT**, **Claude**) and the
phone. The phone never opens a port: it only makes outgoing polls.

```
AI  --POST /command-->  Worker  <--GET /poll--  phone (every 2s, only when bridge ON)
AI  <--GET /result/:id-- Worker  --POST /result--> phone
```

Files:

| file | purpose |
|---|---|
| `worker.js` | the Worker (no npm dependencies) |
| `schema.sql` | D1 tables — `commands` is also the audit log |
| `wrangler.toml` | bindings + `RATE_LIMIT` / `EXPIRY_MS` vars |

---

## Deploy steps

Requires Node 18+ and a Cloudflare account (free tier is enough).

```bash
cd phone-bridge-worker

# 1. log in (opens a browser once)
npx wrangler login

# 2. create the D1 database, then paste the printed id into wrangler.toml
npx wrangler d1 create phone_bridge

# 3. create the tables
npx wrangler d1 execute phone_bridge --remote --file=schema.sql

# 4. set the four secrets — one command per secret, you type each value,
#    it is never echoed and never stored in this repo
npx wrangler secret put DOOM_KEY
npx wrangler secret put CHATGPT_KEY
npx wrangler secret put CLAUDE_KEY
npx wrangler secret put PHONE_SECRET

# 5. deploy
npx wrangler deploy
```

Step 4 gives you a URL like `https://phone-bridge.<account>.workers.dev`.

### Values for the secrets

* **`DOOM_KEY` / `CHATGPT_KEY` / `CLAUDE_KEY`** — make these up, e.g.
  `openssl rand -hex 24`. One per AI, so **each can be revoked alone** with
  `npx wrangler secret delete CHATGPT_KEY` without disturbing the others.
* **`PHONE_SECRET`** — do **not** invent this one. Open the companion app on the
  phone, tap **Copy phone secret**, and paste that exact value here. The phone
  already has it stored; both sides must match.

---

## Phone setup

1. Open the **A11y Bridge** app.
2. Paste the Worker URL into **Worker URL** → **Save Worker URL**.
3. Tap **Copy phone secret** and use it as `PHONE_SECRET` above.
4. Flip **Bridge ON**. The phone now polls `GET /poll` every 2 seconds.
   **Bridge OFF = zero polling = no battery use.**

---

## Calling it

Every AI request must carry its own key:

```bash
W=https://phone-bridge.<account>.workers.dev

# queue a command
curl -s -X POST "$W/command" \
  -H "X-API-Key: $DOOM_KEY" -H "Content-Type: application/json" \
  -d '{"cmd":"tap","params":{"x":540,"y":1200}}'
# -> {"ok":true,"id":"...","expiresAt":...}

# wait for the phone to run it (repeat until status is "done")
curl -s "$W/result/<id>" -H "X-API-Key: $DOOM_KEY"
```

Available `cmd` values: `health`, `tree`, `tap`, `swipe`, `pinch`, `scroll`,
`set_text`, `wait_node`, `screenshot`, `back`, `home`, `recents`.

`tap` takes `{"text"|"viewId"|"x","y"}`; `swipe` takes
`{"start":[x,y],"end":[x,y],"duration":ms}`; `scroll` takes
`{"direction":"forward"|"back"}`.

### Limits

* **Expiry** — a command the phone does not pick up within `EXPIRY_MS`
  (default **60 000 ms**) becomes `expired`.
* **Rate limit** — `RATE_LIMIT` commands per minute per AI key (default **30**),
  answered with `429` and `Retry-After: 60`.
* **Log** — every command is stored with AI, command, timestamps and result:
  `curl -s "$W/log" -H "X-API-Key: $DOOM_KEY"`.

---

## Security

* Three independent keys; revoking one does not affect the other two.
* Keys are compared in constant time.
* `PHONE_SECRET` is required for `/poll` and `/result`.
* Never commit keys, and never paste them into a chat or log.
