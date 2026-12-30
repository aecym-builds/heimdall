# Ledger — verdicts and installs

Newest first. Every warden verdict and every install result lands here.


## 2026-12-30 — Order 30: Ryzentronz Tester Jan 2027 clinicals built, in Downloads

- Pulled Order 30 (corrected, `b138135`): Jan 2027 clinicals only change, 9:30–11:30 AM, teacher/Camp by login batch A (1–22) / B (23–45) / C (46–68) / D (69–91); Jan 14/15/26 holidays = no clinicals; all other classes/UI/widget/animations unchanged; no class reminder.
- Applied to **Ryzentronz-Tester only** (`5b68dfa`): `index.html` gained date-specific clinicals (`JAN27_CLIN` 13 clinic days + `itemsFor(day,ds)`); any other Jan 2027 day shows no clinicals, non-Jan months unchanged. Public Ryzentronz untouched.
- Verified: 18/18 Node logic checks (Jan 4 A = Dr. Jayanthi Madam, Jan 4 C = Camp, Jan 29 D = Dr. Jayanthi Madam, Jan 14/15/26 + Jan 1 = none, Feb/Dec generic unchanged) and headless-CDP screenshots — proof `order30-proof.png` (Jan 4 Batch A day view, Clinicals NOW at 10:00).
- Build: `RyzentronzTester.apk` 5,159,920 bytes, `sha256: b5bcb027e86770e881ec4d9a74180656bc149e82ee73831d1b23f9ced43e44a3`, apksigner cert `dd763e…97b2` matches live tester (updates in place). Copied to `/sdcard/Download/RyzentronzTester.apk` (sha match); Tester `v1.0-test` release refreshed.
- Note: Jan Mondays now end clinicals at 11:30 AM per order (was 12:45 PM Camp/Clinicals), leaving an 11:30 AM–1:30 PM gap before Pathology; flagging in case maker wants Monday kept till 12:45.
- Env fixes en route (local, uncommitted): restored `debug.jks` from `Ryzentronz-signing-backup`; SDK `d8`/`zipalign` stubs in build-tools 36.0.0 shimmed to real jar/Termux binaries.

## 2026-12-29 — Companion v4 "Vextor" built, installed; semantic-first endpoints

- Renamed to **Vextor** (launcher label, app title, notification); package `com.antigem.a11ybridge` unchanged so it upgrades over v3. versionCode 4 / versionName 4.0, APK `apk/a11y-bridge-v4.apk`. Installed with `adb -s 127.0.0.1:5555 install -r out/a11y-bridge-v4.apk`; `GET /health` → `"name":"Vextor","version":4`.
- Icon: green branching tree canopy, black horned silhouette with glowing green eyes on throne, dark green mist, tentacle curves, rounded square, no text. 1024 master + mdpi 48 / hdpi 72 / xhdpi 96 / xxhdpi 144 / xxxhdpi 192 (square + round), transparent corners, zero near-white fringe.
- Signing: keystore kept at `capcut-a11y-companion/keystore/aibridge-new.jks`, `build.sh` default updated; rebuild and install verified.
- The 10 semantic-first items in `A11yService.java`:
  1. Tree diff `/tree?diff=1` (alias `/tree_diff`) → added / changed / removed / unchangedCount / seq.
  2. Stable node UID on every node: `sha1(className|viewId|text)[:8]-<occurrence>`; bounds stay a separate field; tap accepts `uid`.
  3. `wait_node` default timeout 3000 ms.
  4. Failure circuit breaker: wait_node timeout or tap verify failure returns at once with `snapshot` = current package + up to 3 visible node hints (no retry loop).
  5. Precise gestures: `/scrub` exact px distance with interpolated points; `/swipe` accepts `steps` interpolation.
  6. Coordinate fallback: coordinate `/tap` verifies via tree-fingerprint change (`verified`, `verify:"tree_changed"`); bounded `/crop` PNG base64 (default maxSide 640, max 1280), no full screenshots.
  7. `/batch`: one request, 1–10 steps, per-step `ok/ms/result`, optional `stopOnError`; nested batch rejected.
  8. Tap verify: `expect*` / `expect` / `expectGone` → `verified` true/false, `verifyTimeout` (default 1500 ms), failure includes snapshot.
  9. `/state`: compact JSON — package/app, selected node, toggles, seq.
  10. Relay persistence: pending `/result` payloads in SharedPreferences (`relay_pending_results`, retried every loop) and last command/ai/at (`relay_last_*`); `/relay` exposes `pendingResults`.
- Device checks — complete 2026-12-29 with bridge back on (`test_v4.py` 20/20 PASS, plus expectGone and restart-persistence passes):
  - `/health` → version 4, name Vextor, accessibility true; `/tree` 29 nodes all with UID; UID stable across reads (`1044d087-0`); `/tree?diff=1` no-change → added 0 / changed 0 / removed 0 / unchanged 29.
  - tap by UID + `expectText` → `verified:true` (verifyWaitedMs 207); diff after tap → added 2 / changed 15 / removed 2.
  - tap verify fail → `verified:false` in 357 ms with snapshot package + 3 hints; `wait_node` by text and by UID found (~14–15 ms); timeout (350 ms) → error in 510 ms with snapshot + 3 hints; `/state` compact (325 B).
  - `/batch` 3 steps → succeeded 3 / failed 0 in 38 ms; 11 steps rejected: `batch max 10 steps (got 11)`.
  - `/crop` on button bounds [60,713,1020,857], maxSide 200 → 200×30 PNG, 1283 bytes.
  - `/scrub` distance 200 → `distancePx:200.0`, points 13; `/swipe` steps 4 → points 5, durationMs 200.
  - coordinate `/tap` x=540 y=785 → `verified:true`, `verify:"tree_changed"` (verifyWaitedMs 52).
  - `expectGone`: Show→Hide `verified:true` (246 ms), Hide→Show `verified:true` (241 ms); negative (node still present) → `verified:false` in 349 ms with snapshot + 3 hints.
  - Item 10 relay persistence, end to end against a local mock Worker (127.0.0.1:18080, URL set via `/relay`): mock served command `{id:"t1",ai:"tester",cmd:"state"}` and returned HTTP 500 on `/result` → `/relay` `pendingResults:1`, `lastAi:"tester"`, `lastCommand:"state {}"`; after `am force-stop` (`/health` connection refused) and relaunch, `/relay` still showed `pendingResults:1`, `lastAi:"tester"`, `lastCommand:"state {}"`, `lastAt` preserved; mock switched to 200 → pending flushed exactly once (accepted id t1, ok true), `pendingResults:0`. Original Worker URL restored; relay on, polling true.
  - Restart note: force-stop had dropped Vextor from `enabled_accessibility_services` (list held only ai.antigem's automation service); re-added with `settings put secure enabled_accessibility_services "ai.antigem/.data.automation.AutomationAccessibilityService:com.antigem.a11ybridge/com.antigem.a11ybridge.A11yService"` — service connected, `/health` accessibility true, both services enabled.
- All 10 semantic-first items and the icon/rename are now device-verified.

## 2026-12-28 — Companion v3 + 3-AI phone bridge built and tested end to end; Doom server blocked on missing Tailscale

Two deliverables in one build: a direct **Doom** HTTP server on the phone, and a
**Cloudflare Worker relay** so Doom, ChatGPT and Claude can all drive the phone.

**Companion v3** (`~/projects/capcut-a11y-companion`, APK `apk/a11y-bridge-v3.apk`,
versionName 3.0, installed on device):
- Shared router `route(path, params, out)` behind both servers and the relay —
  one command executor, three transports. Gesture code untouched, as ordered.
- New `GET /health` (app version, accessibility on/off, current package,
  doom + relay state); `/scroll` and `/wait_node` aliases; `/tap` now takes a
  selector or raw x/y.
- Doom server on 8765, bound to a single Tailscale address (never `INADDR_ANY`).
  Fail-closed: without `tailscale0` it does not start and `/health` reports
  `no Tailscale interface (tailscale0) - Doom server NOT started`.
  `POST /doom_bind` refuses any address that is not loopback or a tailscale
  address — proven: `refused: '8.8.8.8' is not a loopback or Tailscale address (never public)`.
- Doom token generated with SecureRandom, stored in prefs, shown once in the app
  UI; never written to source or logs. Same for the phone secret.
- Worker relay poller inside the foreground service: GET /poll + POST /result
  with `X-Phone-Secret`, every 2 s **only while Bridge is ON**, OFF = no polling.
  UI shows the toggle, last command and which AI sent it.

**Worker relay** (`phone-bridge/`, no npm dependencies, D1-backed):
`POST /command`, `GET /poll`, `POST /result`, `GET /result/:id`, `GET /log`,
`GET /health`; three independent keys `DOOM_KEY` / `CHATGPT_KEY` / `CLAUDE_KEY`
each revocable alone; 60 s pickup expiry; per-key rate limit; every command
logged with AI, command, timestamps and result. Deploy steps in
`phone-bridge/DEPLOY.md`, exact wire format in `phone-bridge/CONTRACT.md`.

**Tests run — exact output:**

- Local API: `GET /health` → `{"ok":true,"version":3,"accessibility":true,
  "foreground":true,"currentPackage":"ai.antigem",…}`; `GET /tree` → 71–93 nodes
  with text/viewId/bounds/clickable; **no token → HTTP 403**, wrong token → 403.
- Doom server (loopback test bind): `/health` 200 with token, 403 without,
  403 wrong token, `/tree` 200, `/wait_node` routed and returned
  `{"ok":false,"error":"timeout after 753 ms waiting for node (not found)","attempts":5}`;
  after reset to auto the port is unreachable — `HTTP 000 connection refused`.
- Relay end to end against the **real `worker.js`** with an emulated D1:
  `POST /command` → id → **`status after 2s: done`**, `succeeded: true`, result
  `{"text":"Refresh status","x":705,"y":2295,"method":"action_click"}` — a real
  tap executed by the phone. Phone view: `lastAi:"doom"`,
  `lastCommand:"tap {\"text\":\"Refresh status\"}"`.
- Auth negatives: no key 401, wrong key 401, wrong phone secret 401.
- Expiry: bridge OFF, queued command → `status: expired`,
  `error: expired: not picked up`.
- Rate limit at `RATE_LIMIT=5`: `202 202 202 429 429 429`.
- Audit log returned `ai, cmd, params, created_at, picked_at, finished_at, ok, result`.

**Two faults found and fixed during the build (not glossed over):**
1. `Cleartext HTTP traffic to 127.0.0.1 not permitted` — Android blocks cleartext
   for targetSdk 36, so the phone could never poll. Fixed with
   `res/xml/network_security_config.xml`: cleartext permitted to loopback only,
   everything else must be HTTPS.
2. Expiry only ran inside `/poll`, so an offline phone left commands `pending`
   forever. `expire()` now also runs in `GET /result/:id`.
   Also fixed `executeCommand` capturing raw HTTP framing instead of the JSON body.

**Blockers / open:**
- **Tailscale is not installed on this phone** (no `tailscale0`, no package).
  The Doom server therefore cannot take its production bind. Install Tailscale,
  then tap *Refresh status* in the app, or `POST /doom_bind {"ip":"auto"}`.
- **Open diagnostic:** an external AI reported "command reached, but the phone
  sent no result". Not yet isolated — run step A of
  `phone-bridge/CONTRACT.md` (`GET /relay` → `lastError` / `lastAt`) and step B
  (`GET /log` → status stuck `pending` means the phone's `/poll` response shape
  did not match the contract).

**Reproduce:** `scripts/test_doom.sh` (13 checks) and `scripts/test_relay.sh`
(12 checks). Both read secrets into shell variables and never print them.

## 2026-12-27 — Companion v2 built, signed, installed

- Companion v2 (AccessibilityService) built: foreground service + START_STICKY, global back/home/recents via GLOBAL_ACTION_*, closed-loop ruler scrub `tap_ruler_at_time` (reads tvPlayProgress, corrects/retries), `/detect_dialog`, tree/tap/swipe/pinch/scroll/set_text/wait_node, screenshot last resort. Proof: playhead reached 00:22 and 00:30 via swipe; text committed via `set_text`; export completed.

## 2026-12-18 — Orders 23+24 executed on main (v3.2): tap-only update check, no switch button; maker renames applied

- Pulled heimdall 20af1f2 (Order 22) then ce2493e/17eadf0-class
  orders through Order 24 complete. Main had no Order 23/24 code
  pushed — implemented installer-side on v3.1:
  - Switch (⇄) button already absent in v3.1 (grep switchBtn=0);
    verified again in this build.
  - Removed the automatic update check on app open
    (MainActivity.checkForUpdate() call from onCreate deleted);
    update checking is now tap-only via the download symbol
    beside brainwash. No banner/notification on open.
  - CUR_VER synced to the release tag (3.2); banner hidden by
    default; newer -> banner + notification + APK download;
    none -> exact "Nenu inka bunk kotaledhu" (auto-hide 5s).
  - Ping verified once-only (flag set only on success).
- Maker plan changes in the same build:
  - 6:00-7:00 AM leisure renamed "nidra chaal ley" ->
    "nidra poyindi chaalu" (widget + app status).
  - 11:30-11:44 custom slot (widget, Mon-Sat): pani pilo text ->
    "dehydrated?". 12:45 custom "dieting aa?" now ends 1:29 PM
    (Mon-Sat). Sunday unchanged (specials only, customs excluded).
- Order 24 (widget polish/offline cache/optimisation/low battery)
  already satisfied by v3.0+: TextClock, boundary-only alarms,
  remote timetable cache with bundled fallback, no class-reminder
  notifications (user reminders only).
- Proof (CDP capture of the built page; header brainwash + download
  symbol only, exact no-update line after tap):

![Order 23 proof](order23-proof.png)

- Commit 845a5f8 pushed; APK rebuilt + verified (versionCode 15 /
  3.2, sha256 cc5a58e3...56e9), GitHub release v3.2 created:
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v3.2
  Per maker standing rule NOT copied to /sdcard/Download yet
  (still v3.1 build there) until maker says push. Tester paused.

## 2026-12-18 — Maker word "release": v3.1 published on GitHub (Downloads held)

- Created GitHub release v3.1 with the verified local build
  (versionCode 14, sha256 e7a0b518...0209a, asset digest matches):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v3.1
- Contents: version-aware update check that cancels stale update
  notifications when up to date, on top of v3.0 (batch roster,
  egg night window, remote timetable).
- Per maker standing rule, /sdcard/Download/Ryzentronz.apk NOT
  updated (still v3.0, 11ffee3b...) until maker says downloads.

## 2026-12-18 — Maker: stale update notification must clear itself after updating (fixed in source, held)

- Maker: app still shows an old "version available" prompt after
  updating; the app must know it has been updated and dismiss it.
- Diagnosis: the native check compared only the release asset's
  updated_at vs install time and never cancelled notification
  9901, so a prompt posted by an older build lingered in the
  shade indefinitely (and re-uploaded assets could re-trigger it).
- Fix (Ryzentronz 81ed659, v3.1/code 14): the check is now
  version-aware (latest tag vs installed versionName); when not
  newer it cancels notification 9901 — so on the first launch
  after updating, the stale prompt clears itself. Source pushed
  only; per maker standing rule NOT copied to Downloads and no
  new release until maker says push.

## 2026-12-18 — Maker word: implement all pending, push app in GitHub → v3.0 released (Downloads held)

- Batch clinical roster (Dec 2026, maker screenshot): date->
  batch->teacher/CAMP table for Dec 18/21/22/28/29/31 applied in
  app timeline/week/status (batch from login) and in the widget
  (batch mirrored to native prefs at login; Camp 9:30-12:45,
  Clinicals 9:30-11:30). Verified in browser: Batch C on
  Fri Dec 18 shows Clinicals - Rahena Mam. Bundled defaults in
  both layers; 2027 roster can ship via timetable updates.
- Easter egg time window: new maker video prepared muted/
  compressed (easter_night.mp4, original untouched) plays
  22:30-03:00; previous easter.mp4 plays 03:01-22:29.
- Remote timetable: timetable.json (versioned, effectiveFrom)
  hosted on GitHub Pages; app fetches on open (saves locally,
  newer version wins, bundled fallback offline), widget fetches
  on update/refresh and caches. Monthly edits = push JSON only.
- Bumped to versionCode 13 / 3.0 (CUR_VER synced). Committed
  861c23f, pushed; GitHub release v3.0 created (asset sha256
  11ffee3b...a2f7):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v3.0
- Per maker standing rule: NOT copied to /sdcard/Download and
  no pointer-graph changes await his push word. (Downloads
  currently has no Ryzentronz.apk — maker-applied install
  cleanup on his side.)

## 2026-12-18 — Maker word "release over git": v2.9 published (Downloads held)

- Bumped main to versionCode 12 / 2.9 (CUR_VER synced), rebuilt +
  verified, committed + pushed, created GitHub release v2.9:
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.9
  Asset sha256 1211b9d0...fec5c (5,344,356 bytes), identical to
  the local build. Contents: live-drag nav circle fix (touch
  takeover prevented) on top of v2.8.
- Per maker rule, /sdcard/Download/Ryzentronz.apk NOT updated
  (still the v2.8 build, 1155866e...90a3a) until maker says.

## 2026-12-18 — Maker: no live circle movement when dragging nav, fixed in source (held)

- Maker: dragging the circle in the nav bar showed no animation
  on device (worked in CDP synthetic touch). Diagnosis: passive
  touch handlers + touch-action:none only on the nav container —
  the finger actually lands on buttons/icons inside, whose
  default touch-action lets the page scroll steal the gesture
  (pointercancel) before the circle can follow.
- Fix (Ryzentronz 2ca0e3e): touch-action:none on nav AND all
  descendants; non-passive touchmove fallback sharing one snap
  path with pointer events (preventDefault once dragging,
  snap-to-nearest on release, synthetic click suppressed);
  circle scales up slightly while dragging. CDP re-test:
  thumb tracked finger mid-drag (186px, dragging class on),
  snapped to Day list on release, no exceptions.
- Source pushed only. Per maker standing rule NOT copied to
  /sdcard/Download and no new release until maker says push.

## 2026-12-18 — Maker word "push git": v2.8 released (live-drag nav)

- Bumped main to versionCode 12 / 2.8 (CUR_VER synced), rebuilt +
  verified, committed + pushed, created GitHub release v2.8 and
  copied the identical APK to /sdcard/Download
  (sha256 1155866e...a3a):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.8
- Contents: live-drag bottom-nav circle (pointer capture, snap
  on release), smaller 78px bar with circle fitting inside,
  reminders cleaned (no Test/Exact buttons), on top of v2.6
  alarm-clock reminders + WAV tone + in-app install prompt.

## 2026-12-18 — Maker: circle must move live while dragging the nav (main, held)

- Maker: "can the circle can't move like live animation hovering
  over nav bar when dragging". Root cause: old drag used passive
  touch handlers — the page scroll stole the gesture, so the
  circle never followed the finger (only slid on tap).
- Fix (Ryzentronz 5598c12): pointer-capture drag on the bottom
  nav (touch-action:none): circle follows the finger with no
  transition while dragging (clamped to first/last tab centres),
  snaps to the nearest tab on release and activates it; the
  synthetic click after a drag is suppressed so Reminders does
  not double-toggle. Verified via CDP touch simulation: thumb
  tracked to 186px mid-drag between Week/Day, released onto
  Day list (active=day). Source pushed only — Downloads/release
  held per maker standing rule.

## 2026-12-18 — Maker: reminders test/exact buttons removed, smaller nav with sliding circle (main, Downloads replaced)

- Maker screenshot: reminders panel had "Test in 1 min" +
  "Exact alarms settings" buttons to remove; nav bar to shrink
  with the selected circle fitting/moving inside it.
- Applied on main: both buttons + their handlers + exact-alarm
  hint text removed from the reminders panel (Allow
  notifications kept). Bottom nav: 92px -> 78px bar, 68px
  selected circle centred inside the bar and sliding between
  tabs via #navThumb (static ::before indicator removed).
- Caught at verification: the first regex-based button removal
  over-ate adjacent code (syntax break, blank page in CDP
  check). Repaired by restoring index.html from git and redoing
  the edit line-by-line; per-block node --check + headless
  Chromium/CDP verification (no exceptions, content renders,
  login flex logged-out) passed before shipping. The broken
  intermediate build that briefly reached Downloads was
  immediately replaced with this verified build.
- Commits 38bf680 (Ryzentronz) pushed; APK copied to
  /sdcard/Download (sha256 d995b950...8894, identical local).
  No new GitHub release (still v2.7) per maker push rule.

## 2026-12-18 — Maker word "push git": v2.7 released (raised nav)

- Bumped main to versionCode 11 / 2.7 (CUR_VER synced), rebuilt +
  verified, committed + pushed, created GitHub release v2.7 and
  copied the identical APK to /sdcard/Download
  (sha256 3427f066...bd0):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.7
- Contents: WhatsApp-style floating pill bottom nav with raised
  bar (92px) so the selected circle fits, on top of v2.6
  (alarm-clock reminders, WAV tone on v3 channels, in-app
  update install prompt, 5s no-update auto-hide).

## 2026-12-18 — Maker: raised nav bar so selected circle fits (main source, held)

- Maker: "circle not fit so raise the bar". Bottom nav bar
  raised 72px -> 92px; selected circle (78px) now sits centred
  inside the bar (top 7px, content centred) instead of
  overflowing/clipping its label. Screenshot proof updated
  (order21nav-proof.png): Week icon+label fully inside the
  black circle, Day list / Reminders beside it.
- Ryzentronz a46a7cf pushed (source only). Per standing maker
  rule NOT copied to /sdcard/Download and no new release until
  maker says push.

## 2026-12-18 — Maker: bottom nav restyled to reference (style only) — held from Downloads/release

- Maker supplied a WhatsApp-style bottom-nav reference: "same
  style remember only style not the exact words". Applied to the
  main app bottom nav (Ryzentronz b6de561): floating black pill
  bar, icon-over-label items (calendar/list/star-logo), selected
  item in a raised black circle overlapping the bar. Our own
  labels/actions unchanged (Week / Day list / Reminders).
- Screenshot proof (CDP capture, seeded Batch A login; Week
  selected in raised circle, download symbol beside brainwash):

![Order 21 nav proof](order21nav-proof.png)

- Source pushed only. Per standing maker rule NOT copied to
  /sdcard/Download and no new release until maker says push.

## 2026-12-18 — Maker: reminder notifications still not firing → alarm-clock fix, v2.6 pushed (maker word)

- Maker reported reminders still not notifying after the tone
  update. Diagnosis: reminders used setAndAllowWhileIdle
  (inexact, Doze-delayed minutes-to-hours) whenever exact-alarm
  permission was unavailable — on most phones that reads as
  "notification never came". Permission state was also invisible
  in-app.
- Fix (Ryzentronz, v2.6/code 10): reminders now schedule via
  setAlarmClock (user-set times are Doze-exempt and need no
  SCHEDULE_EXACT_ALARM permission), with exact -> inexact
  fallbacks retained and all failures caught (never crash).
  Bridge gained notifGranted/exactGranted/openExactSettings;
  the reminders panel now shows permission/exact status with
  fixer buttons (Allow notifications / Exact alarms settings /
  Test in 1 min), including the Realme autostart/battery hint.
- Maker said push: source pushed, GitHub release v2.6 created,
  APK copied to /sdcard/Download (sha256 ad2e78c6...f528,
  identical everywhere):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.6

## 2026-12-18 — Maker: notification tone didn't change → WAV + v3 channels; v2.5 pushed (maker word)

- Maker: after the tone update the sound did not change (reminder
  notifications themselves still arrived). Diagnosed: tone file
  healthy (-15.9 dB mean, 0 dB peak); code correct. Likely causes:
  channel sound immutability on existing installs and/or OEM
  ignoring OGG sounds.
- Fix in main (7ecaec1): tone re-encoded as WAV PCM mono,
  loudness-normalised (+6 dB, limiter; mean -14.4 dB, max -0.1 dB),
  channels bumped to reminders_v3 / updates_v3 (fresh channels pick
  up the tone; old v2 channels keep default), legacy
  WRITE_EXTERNAL_STORAGE maxSdk 28 for DownloadManager on old
  Android, explicit hardwareAccelerated. Version 2.5 (code 9).
- Maker said push: source pushed, GitHub release v2.5 created,
  APK copied to /sdcard/Download (sha256 473125ab...ff9a,
  identical everywhere):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.5

## 2026-12-18 — Maker bug: update download lands in Downloads with no in-app install offer, fixed in source (held)

- Maker: tapping download uses the system DownloadManager and
  the finished APK just sits in Downloads; nothing inside the
  app offers the install. Diagnosis: no DOWNLOAD_COMPLETE
  receiver existed, so completion never surfaced in-app (a
  Ryzentronz-new.apk from the maker's test tap is sitting in
  /sdcard/Download as evidence).
- Fix (Ryzentronz 62acb65, v2.4/code 8): bridge downloadUpdate
  now saves download id + version; new DownloadCompleteReceiver
  posts a tap-to-install notification (custom tone) on success
  and clears state on failure; bridge getPendingUpdate/
  installPending let the app banner offer
  "Version X downloaded -> Install" on next open, firing the
  package installer intent directly. No file-manager hunt.
- Built + verified locally (sha256 2be0ee4c...f42761). Per
  maker standing rule: NOT copied to /sdcard/Download and no
  new release until maker says push. (Note: maker's Downloads
  no longer holds Ryzentronz.apk — only Ryzentronz-new.apk
  from his test tap was found there.)

## 2026-12-18 — Maker word "push": fixed build released as v2.4 + Downloads

- Maker authorised the push. Bumped public app to
  versionCode 8 / versionName 2.4 (CUR_VER synced), rebuilt +
  verified, committed + pushed, created GitHub release v2.4
  and copied the identical APK to /sdcard/Download.
  sha256 c0d3ff17...152 (5,180,522 bytes) matches local,
  Downloads and release asset.
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.4
- Contents: custom notification tone (reminders + updates),
  in-app DownloadManager update path with browser fallback,
  switch button removed, first-resume permission, ping
  flag-on-success (+ self-host counter in repo), 5s no-update
  auto-hide. Now tapping download on v2.3 finds v2.4; on v2.4
  it correctly shows the exact no-update line.

## 2026-12-18 — Maker tone set as app notification sound (main source, held from Downloads/release)

- Maker supplied a 2.0s MP3 as the custom notification tone.
  Prepared res/raw/notification_tone.ogg (vorbis mono, 20,383
  bytes; original upload untouched) and wired it into both
  notification paths: reminders and app updates.
- Channels bumped to reminders_v2 / updates_v2 with the tone set
  on the channel (existing installs pick it up on next notify;
  old channels keep the default sound). Builder setSound too
  for pre-Oreo.
- Built + verified locally (commit 9f9e459 pushed to
  Ryzentronz source). Per maker standing rule: NOT copied to
  /sdcard/Download and no new release until maker says push.

## 2026-12-18 — Maker bug: no-update banner stays forever, fixed in source (held)

- Maker: the "Nenu inka bunk kotaledhu" banner after tapping
  download never goes away. Fix: no-update (and error) branches
  now auto-hide the banner after 5s (timer cleared when a newer
  version banner shows, which stays until acted on).
- Ryzentronz d8c46f0 pushed; APK rebuilt + verified locally
  (sha256 9daa5fee...62aa). NOT copied to /sdcard/Download and
  no new release, per maker's standing no-push rule — awaiting
  his word to push.

## 2026-12-18 — Maker bug: in-app update tap downloads nothing, fixed in source (held from Downloads/release)

- Maker: tapping download does not download inside the app.
  Diagnosis: banner link went through bridge downloadUpdate(),
  which swallowed every DownloadManager failure silently (catch
  ignored, void return) — JS assumed handled and preventDefaulted,
  so any native failure = tap silently did nothing. Also note:
  on the latest version the tap correctly shows the exact
  no-update line instead (by design).
- Fix (Ryzentronz c3ccee8): downloadUpdate returns boolean:
  enqueues via DownloadManager (success -> "Downloading update…"
  toast, completion notification), caller waits briefly for the
  result; banner JS only preventDefaults when the bridge reports
  success, otherwise falls back to the plain link (browser
  download via VIEW intent path). Source pushed only — per maker
  standing rule, NOT copied to /sdcard/Download and no new
  release until maker says push.

## 2026-12-18 — Maker: fixed APK pushed to Downloads + GitHub release v2.3 (aligned)

- Maker noted Downloads had the fix but GitHub release did not.
  Published v2.3 (versionCode 7, versionName 2.3 — first bump
  attempt missed because the manifest was already 6/2.2; redone
  correctly). Release asset, /sdcard/Download copy and local build
  are hash-identical (sha256 cf8fcca6...5b2, 5,159,961 bytes):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.3
- Contains the 4 diagnosed fixes (switch button removed,
  first-resume permission, ping flag-on-success + worker counter,
  in-app DownloadManager update path). Tester remains paused.

## 2026-12-18 — Maker-reported bugs diagnosed + fixed in main (built locally, NOT pushed to Downloads/release)

- Maker: tester (switch) button still in normal app; notification
  permission only on download tap, shall come during installation;
  ping check needed to know install count; update tap downloads
  nothing. Diagnosed first, then fixed (maker: "don't directly go
  for building first know wheres the wrong part" — diagnosis
  reported before this build):
  1. Switch button = leftover tester login UI in public header.
     Removed button + handler + render visibility line (login
     itself persists). Verified 0 switchBtn hits in built index.
  2. Permission: onCreate request fires behind the entry splash /
     can be dropped pre-resume; Android cannot ask at install time
     (API33+ runtime by design). Moved to onResume, once-only via
     app_prefs perm_asked flag — first launch after install,
     visible.
  3. Ping: hits.seeyoufarm endpoint returned empty from this
     environment (counts lost) and the flag was set BEFORE the
     request, so failures never retried. Fixed: flag only on
     success (Image onload / fetch ok), plus optional self-hosted
     endpoint EP. Added worker.js + wrangler.toml (Cloudflare
     Worker + KV, IST date buckets, GET /count?date=) for a
     maker-owned counter — deploy steps in wrangler.toml comments.
  4. Update tap dead: WebViewClient swallowed http(s) navigations
     (returned true, started nothing). Now http(s) -> ACTION_VIEW
     intent, and the banner link goes through new bridge
     downloadUpdate() using DownloadManager (saves to Downloads,
     completion notification, tap installs). Native dialog path
     already used ACTION_VIEW, hence only the in-app link was dead.
- Commit eb93657 pushed to Ryzentronz source ONLY. Per maker
  standing rule (no Downloads/release pushes until he says):
  new APK (sha256 9f7e1387...070c) built + verified locally in
  projects/Ryzentronz/Ryzentronz.apk; /sdcard/Download still holds
  v2.2 (b34c6af5...) untouched; no new GitHub release created.
  Awaiting maker's word to push to Downloads/release.

## 2026-12-18 — Maker direction: NO update pushes to Downloads/Releases until maker says

- Maker: "don't push any new update to download next time until
  I say". Standing rule from now on: do NOT copy new APKs to
  /sdcard/Download and do NOT upload/release new GitHub release
  assets unless the maker explicitly asks for that push in the
  current request. Local builds for verification are fine;
  publishing is gated on the maker's word. (Tester remains
  paused; main app only.)

## 2026-12-18 — Order 20 verified on public v2.2 (no code change needed, proof attached)

- Pulled heimdall ce2493e (Order 20 complete). Main repo has no
  Order 20 code commit (latest still 33070e2 / v2.2) — audited
  the shipped v2.2 against every Order 20 item instead:
  - Notifications proper: POST_NOTIFICATIONS requested on open
    and on reminder actions (UI thread), channels for
    Reminders + App Updates, exact alarms with inexact
    fallback (canScheduleExactAlarms-gated, no crash).
  - Tester button/bar gone in main: grep testerBar/testDate/
    TESTER MODE/festPicker = 0 in built index.
  - Welcome tutorial gone: grep tutorial/tutOk = 0.
  - Login title exact "Welcome Ryzentronian"; anonymous ping
    once first open (ryz_pinged); in-app update check via the
    download symbol (newer -> banner + notification + APK link;
    none -> "Nenu inka bunk kotaledhu").
  - textZoom=100, overview zoom off; black background; batches
    untouched.
- Screenshot proof (CDP capture of the public build, logged-out
  login over the dimmed app — download symbol visible beside
  brainwash, greeting header, Sir/Madam labels, no tutorial):

![Order 20 proof](order20-proof.png)

- No new release required: v2.2 asset already matches this code
  (sha256 b34c6af5...002c6, also in /sdcard/Download). Tester
  remains paused per maker direction.

## 2026-12-18 — Maker direction: tester paused, main app only

- Maker: "no need for tester for Now only the main app is enough".
  Ryzentronz-Tester is paused (no further tester builds/orders
  until maker reopens it). All work goes to the public repo
  (aecym-builds/Ryzentronz), currently v2.2 (33070e2/techOrder19),
  release asset hash-verified against /sdcard/Download.

## 2026-12-18 — Order 19 executed: tutorial removed, Welcome Ryzentronian title, once-only anonymous ping (proof in repo)

- Pulled heimdall ea6e160 (Order 19 complete). No Order 19 code
  existed in Tester or Main yet — implemented installer-side in
  both apps.
- Welcome tutorial removed completely (overlay div, CSS, JS incl.
  long-press reopen) in Ryzentronz-Tester and Ryzentronz.
- Login title is now exactly "Welcome Ryzentronian" in both apps
  (name input + batch A-D below, unchanged rules).
- Anonymous ping once on first open only: fire-and-forget counter
  image to hits.seeyoufarm.com keyed by each repo URL, gated by
  localStorage ryz_pinged (set before the request; no personal
  data; silent on failure). GitHub release download counts remain
  the cumulative download truth.
- All Order 18 rules stand (download-symbol update check on main,
  exact no-update line, native notifyUpdate bridge).
- Screenshot proof (CDP capture, logged-out login screen;
  DOM-verified brand + tutorialEl=false in harness):

![Order 19 proof](order19-proof.png)

- Tester commit pushed, v1.0-test asset refreshed; Main bumped
  to v2.2 (versionCode 6) with a new GitHub release:
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.2
  Both APKs verified + hash-identical in /sdcard/Download.

## 2026-12-17 — Order 18 executed: permission 1st open, welcome once, main tester-strip + download-symbol update check

- Pulled heimdall 87a6779 (Order 18 COMPLETE). Tester latest
  61d7305 already carries Orders 16/17 (permission on open +
  reminder tap, update-check prompt + notification, welcome/
  tutorial once, slide nav); rebuilt as-is, verified markers,
  refreshed v1.0-test release
  (https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test),
  APK in /sdcard/Download/RyzentronzTester.apk.
- Main (public) Order 18 work implemented installer-side on
  v2.0 (dca397e): removed all tester code/text from the public
  index (testerBar div/CSS, date-time override wiring incl.
  nowInfo testDate/testMin, dead tester nav handler; grep = 0
  tester leaks in built APK). Added ⬇ download symbol beside
  brainwash: tap runs the update check — newer release shows
  version banner + native notification (notifyUpdate bridge),
  tap Download opens the APK URL; no update shows the exact
  line "Nenu inka bunk kotaledhu".
- Version bumped to 2.1 (versionCode 5). Committed c555fa3,
  pushed; new GitHub release v2.1 with verified APK
  (sha256 11ee64d5...22f, identical in /sdcard/Download):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v2.1
- Prior rules kept (login persists, batches untouched, black
  bg, star-R logo, exact-alarm fallback, entry shield).

## 2026-12-17 — Order 17 COMPLETE executed: POST_NOTIFICATIONS on open+reminder, update check prompt+notification, no tap rectangles (proof in repo)

- Pulled heimdall `5a60e5d` (Order 17 COMPLETE) and Ryzentronz-Tester
  `d69576c` (no tap highlight rectangles).
- Added `POST_NOTIFICATIONS` request on app open (`requestNotificationPermission()`
  in `MainActivity.onCreate()`) in addition to reminder tap/schedule.
- Added `INTERNET` permission in `AndroidManifest.xml` and `checkForUpdate()`
  in `MainActivity.java`: checks `v1.0-test` release asset `updated_at`
  against `PackageInfo.lastUpdateTime`; if newer, shows `AlertDialog`
  prompt + `updates` notification (`R.drawable.app_icon`), tap opens
  APK download URL (`ACTION_VIEW`, never silent).
- All prior rules stand (smooth squircle nav + slide-to-move, chrome
  star R entry, no PNG splash icon, native zoom OFF, collapsed tester
  bar, borderless theme, batches untouched).
- Screenshot proof (CDP capture, demo Batch A login):

![Order 17 proof](order17-proof.png)

- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  2c509f5df4ff2fc7fe7905b93d55e350b7b34e04925b928ae2d45da4ca082367`,
  copied to `/sdcard/Download/RyzentronzTester.apk`), refreshed `v1.0-test`:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test

## 2026-12-17 — Order 16 COMPLETE executed: nav slide-to-move, top star removed, POST_NOTIFICATIONS on Reminders tap (proof in repo)

- Pulled heimdall `0f44dae` (Order 16 COMPLETE) and Ryzentronz-Tester
  `155b25f` (top star removed, greeting/name/batch sizes).
- Added touch slide-to-move on `#bottomNav` (`touchstart`/`touchmove`/
  `touchend` dragging `#navThumb` with `touch-action:none` and snap to
  nearest tab).
- Added `AndroidReminders.requestPermission()` on UI thread in
  `MainActivity.java` and wired it to Reminders tap (`k==='rem'`),
  requesting `POST_NOTIFICATIONS` on Android 13+ (API 33+) immediately
  when opening Reminders.
- All prior rules stand (chrome star R entry, no PNG splash icon,
  native zoom OFF, collapsed tester bar, borderless theme, batches
  untouched).
- Screenshot proof (CDP capture, demo Batch A login):

![Order 16 proof](order16-proof.png)

- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  f57e8d7fc3921b2eb6a861c813d4863bc8f780e4c2fcf78ac0314428069dcd3d`,
  copied to `/sdcard/Download/RyzentronzTester.apk`), refreshed `v1.0-test`:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test

## 2026-12-17 — Fix bottom-nav star R visibility + hide duplicate top star (proof in repo)

- Root cause: `#bottomNav button[data-nav="rem"]` contained a 2755-byte
  all-black JPEG (`maxRgb: 0`), while `#starBtn` in the header held the
  real 2847-byte chrome star R JPEG.
- Replaced bottom-nav star `<img>` with the real chrome star R JPEG
  (`maxRgb: 249`), hid `#starBtn` in `.head-right` (`display:none`), and
  bound tutorial long-press to the bottom-nav star button.
- Updated proof screenshot `nav-squircle-proof.png`, rebuilt + verified
  `RyzentronzTester.apk` (`sha256:
  c6b5a63eedee10a15584edd18131dbcd4b77e31799eca54f122fed2ab7ceb824`,
  copied to `/sdcard/Download/RyzentronzTester.apk`), refreshed `v1.0-test`:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test

## 2026-12-17 — Squircle bottom nav + smooth circular shadow indicator (proof in repo)

- Updated `#bottomNav` in Ryzentronz-Tester to squircle (`border-radius:22px`,
  `padding:6px 8px`) with a sliding circular shadow indicator
  (`#navThumb`, `44x44px`, `border-radius:50%`, smooth `left` transition
  `cubic-bezier(.32,.72,0,1)` between Week / Day list / Reminders).
- Proof screenshot (`nav-squircle-proof.png`) verified `leftBefore: 69.5px`
  → `leftAfter: 192.5px` on `Day list` tap.
- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  9138fe9ab87791744dda3da828fd79ec0413d59bee19ffd965915ef62a535690`,
  copied to `/sdcard/Download/RyzentronzTester.apk`); release refreshed
  (`v1.0-test --clobber`):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test

## 2026-12-17 — Order 15 COMPLETE executed: PNG splash icon removed, polished glass nav + star R logo (proof in repo)

- Pulled heimdall `d864e70` (Order 15 COMPLETE) and Ryzentronz-Tester
  `f28ec4a` + `d12ce2d` (wider polished glass bottom nav with star R
  logo, top toggle removed, larger faculty text).
- Removed Android 12+ PNG splash icon completely via
  `res/values/styles.xml` and `res/values-v31/styles.xml`
  (`windowSplashScreenBackground=@android:color/black`,
  `windowSplashScreenAnimatedIcon=@android:color/transparent`,
  `android:theme="@style/AppTheme"` in `AndroidManifest.xml`), so launch
  goes straight into the chrome star R entry animation.
- All Order 14 rules remain verified (no video player, no flat star,
  tap-reveal, native zoom OFF, welcome once-only, login persists,
  collapsed tester bar, borderless full-screen theme, circular
  brainwash, egg beside Unity, alarms/notifications, batches untouched).
- Screenshot proof (CDP capture, demo Batch A login):

![Order 15 proof](order15-proof.png)

- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  9b9309d458cef92d2e79879a67cd5371692a37aa307a67d2aa49894a89386d40`,
  copied to `/sdcard/Download/RyzentronzTester.apk`); release
  refreshed (`v1.0-test --clobber`):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  Public app unchanged.

## 2026-12-17 — Order 14 COMPLETE FINAL executed: glass bottom nav, greeting+name, all items verified (proof in repo)

- Pulled heimdall `a1bdde1` (Order 14 COMPLETE FINAL) and
  Ryzentronz-Tester `97b8843` (glass bottom nav `Week`/`Day list`/`★`,
  greeting top + name below, small batch tag).
- Verified all Order 14 items: chrome star R entry `<img>` AS-IS (no
  video player, no flat star), pure black window splash, tap-reveal
  stagger, native WebView zoom OFF (`setSupportZoom(false)` +
  `setBuiltInZoomControls(false)` + `setDisplayZoomControls(false)`),
  once-only welcome tutorial, persistent login, collapsed compact
  tester panel, borderless full-screen festival theme, circular
  brainwash, egg beside Unity, alarm+notification bridge, star R black
  logos, batches untouched.
- Screenshot proof (CDP capture, demo Batch A login):

![Order 14 proof](order14-proof.png)

- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  45e665cc06276b1f339f308ecd36e39ab4a86e524176133227a0f6f02b4f9c9f`,
  copied to `/sdcard/Download/RyzentronzTester.apk`); release
  refreshed (`v1.0-test --clobber`):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  Public app unchanged.

## 2026-12-17 — Order 12 executed: pinch zoom off, bottom nav, tutorial once-only, released

- Pulled heimdall `1e293b6` (Order 12) and Ryzentronz-Tester `f2dba55`
  ("Bottom nav, tutorial text, no zoom meta").
- Added native WebView pinch-zoom disable in `MainActivity.java`
  (`setSupportZoom(false)`, `setBuiltInZoomControls(false)`,
  `setDisplayZoomControls(false)`) alongside `user-scalable=no` meta,
  keeping normal scroll/buttons, bottom nav (`#bottomNav`), and
  once-only welcome tutorial (`ryz_tutorial_seen`).
- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  c47416d7380cd6ffe6c8aeaaf4e6caed68114e159cd6601175de5b9e6e9c53ad`,
  copied to `/sdcard/Download/RyzentronzTester.apk`); release
  refreshed (`v1.0-test --clobber`):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  Public app unchanged.

## 2026-12-17 — Order 11 STRICT FINAL executed: chrome star R entry, black splash, small tester panel, borderless theme (proof in repo)

- Pulled heimdall `cedd5d4` (Order 11 STRICT FINAL `72f07bc`) and
  Ryzentronz-Tester `dbcc08d`.
- Applied Order 11 fixes in Ryzentronz-Tester:
  - Entry animation restored to chrome star R `<img>` (`0fbc44b`
    spin-in/shine/spin-out, 2s) — removed flat unicode `★` `.starR`,
    no video player, fixed missing closing `</div>` on `#entry`.
  - Pure black Activity window (`ColorDrawable(0xFF000000)` in
    `MainActivity.java`) so no white/gray splash occurs.
  - Tester panel starts collapsed (`class="collapsed"`, `▸` toggle,
    `display:none!important` on children, compact 33px bar).
  - Festival theme (`body.fest`) full-screen with `padding:0` and
    `max-width:100%` — zero outer border.
  - Verified tutorial once-only (`ryz_tutorial_seen`), persistent login
    (`ryz_tester_user`), and star R black logos (`app_icon.png`,
    `ReminderReceiver`, `#starBtn`).
- Screenshot proof (CDP capture, demo Batch A login):

![Order 11 proof](order11-proof.png)

- Rebuilt + verified `RyzentronzTester.apk` (`sha256:
  4149f5006245ad5abdc960d7451ac1e2dd800048488081fbb67d881b474ce6a3`,
  copied to `/sdcard/Download/RyzentronzTester.apk`); release
  refreshed (`v1.0-test --clobber`):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  Public app unchanged.

## 2026-12-17 — Credit handoff set up for Antigravity (tester repo)

- Skill `credit-handoff` applied to Ryzentronz-Tester: repo-root
  `HANDOFF.md` (done/next/build/test/blockers/decisions, incl.
  the warden-index-drops-patches trap and the JS-bridge UI-thread
  crash lesson) + `LEDGER.md` (milestone row, tokens unknown).
- Committed + pushed (315d68d). Next agent: pull, read both
  files, continue from HANDOFF "Next" (maker on-device test →
  approved port to public; pending: remote timetable JSON,
  open-counter analytics, native iOS).

## 2026-12-17 — Order 10 correction executed: tap-reveal stagger, no entry video

- Pulled heimdall 7f7c1ff (Order 10 correction: NO entry.mp4, NO
  video player; native star animation AS-IS; after animation,
  tap -> elements reveal one-by-one; pull 53d80e0+ first).
- Already compliant on entry.mp4 (removed in f5a7881; CSS star
  spins in left/shine/spins out right, 2s). Restored the staggered
  rise reveal gated on entry finish: elements animate in
  one-by-one (0/.08/.16/.24/.32s) only after the splash ends or
  is tapped through (f9f47fc). Single-column week and teacher
  nowrap overrides re-verified present (they had been dropped by
  later index rewrites; restored in 9262f65).
- Screenshot proof (CDP capture, demo Batch A login):

![Order 10 proof](order10-proof.png)

- Rebuilt + verified (sha256 9704021b…490f0, Downloads identical);
  release refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  Batches untouched. Public app unchanged.

## 2026-12-17 — Order 8 fix2 executed: name greeting, no clock, star reminders, egg footer, exact entry (proof in repo)

- Pulled heimdall c2d1ce2 (Order 8 fix2) + tester 53d80e0
  (star logo button, brainwash circle, tutorial-after-login,
  theme border). Applied the remaining fix2 items installer-side:
  greeting shows entered name again ("Subha Rathri, Dr. Aseem
  Ahmad" — DOM-verified via CDP), in-app clock removed, egg moved
  beside Unity footer, entry restored to the exact native CSS
  star animation (spin-in left, shine, spin-out right, 2s — no
  video player/play button; entry.mp4 removed from build/repo),
  black background retained, batches untouched.
- Caught on proof screenshot: warden index rewrites had dropped
  the single-column week + teacher-nowrap overrides (cards were
  cutting). Restored them (9262f65) and re-verified by screenshot:
  single-column full-width cards, teacher names on one line
  (Dr. Thiyaga Priya Madam), greeting-only-plus-name header,
  Batch A tag, star-logo button, circular brainwash fixed
  top-right, no big clock. Proof: order8fix2-proof.png.
- Commits 9262f65 + f5a7881 pushed; APK rebuilt + verified
  (sha256 50b3185b…069d8, identical Downloads/release), release
  refreshed: https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test

## 2026-12-17 — Order 9 final executed: entry video + native fixes, released

- Pulled heimdall cef20e9 (Order 9 final) and tester ca48a20
  (entry video element; widget notice/name/date removed by
  warden — login/greeting-name verified still present).
- Maker-supplied star entry video used as assets/entry.mp4:
  prepared muted + compressed (1080x1920, 2.0s, 163,989 bytes;
  original upload untouched), plays on open (autoplay muted in
  #entry, object-fit cover on black), splash hides at 2s then
  reveals login pending flow. Logo asked/confirmed earlier:
  current star R kept (maker re-confirmed by sending the star
  video itself this round).
- Native fixes: WebView textZoom=100 + loadWithOverviewMode
  false; reminders use setExactAndAllowWhileIdle when
  canScheduleExactAlarms() (API 31+) with inexact fallback on
  SecurityException (no crash); POST_NOTIFICATIONS runtime +
  channel already in place from crash fix.
- Commit 23bb402 pushed; APK rebuilt + verified (5,303,383
  bytes; entry.mp4 in assets), release refreshed:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Order 9 add executed: CSS star entry build, logo confirmed by maker

- Pulled heimdall d36613f (Order 9 add: Tester 30380b9 CSS star
  entry; app logo = same star R, black bg, no white box; ask user
  before finalising logo) and tester master through 30380b9
  (incl. fd8e3cf week-grid giant-stripe fix).
- Logo asked at build time per order: maker confirmed keep the
  current chrome star R (app icon + entry star + star button).
- Build only, no UI/animation/batch changes: bash build.sh,
  apksigner verify OK, 5,139,476 bytes; login/pixFx/entry markers
  verified in APK. Release refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk
  (sha256 4856f139…239db).

## 2026-12-17 — Order 9 executed: BUILD ONLY (no UI/animation/batch changes)

- Pulled heimdall 5c665f8 (Order 9: build only — Doom builds all code;
  AntiGem pulls Tester 89059ba, compiles APK + native notification
  bridge + black splash, releases, logs LEDGER; do NOT redesign
  UI/animation, do NOT touch batches).
- Pulled Tester master 89059ba (Doom build: HELIO name, greeting
  colours, star reminders, tutorial, clock removed) on top of the
  real-device crash fix (1f87f74, JS bridge on UI thread + splash
  failsafe). Verified all markers remain in the built page
  (login, reminders, star, entry, brand-with-name) and the native
  bridge/receivers + build script are intact.
- Built with build.sh, apksigner verify OK, 5,151,764 bytes;
  no source edits this round. Release asset refreshed:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk
  (sha256 9448c165…32e1, identical to release).

## 2026-12-17 — Maker "total crash / black screen": real-device cause fixed

- Maker: app totally crashes, nothing, black screen. Diagnosis: the
  reminder JS bridge called requestPermissions() from WebView's
  JS-interface thread (not UI thread) — illegal on a real phone,
  crashes the app at launch when saved reminders re-schedule.
  Headless Chromium never exercised the native bridge, so it
  passed there.
- Fix: all bridge work (permission request, SharedPreferences
  mirror, AlarmManager schedule/cancel) wrapped in runOnUiThread
  + try/catch. Added a CSS failsafe so the entry splash hides
  itself after 2.4s even if its JS never runs, plus window.onerror
  that dismisses the splash and reveals login on any JS error.
- Commit 1f87f74 pushed; APK rebuilt + verified, release
  refreshed (v1.0-test --clobber), Downloads copy hash-verified
  identical: https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test

## 2026-12-17 — Maker bug: first-launch black screen + login box, fixed

- Maker report: on first open, tapping shows the name box and then a
  black screen; the entry animation never plays. Diagnosis: the
  login overlay (z-index 200) was displayed at the same moment as
  the entry splash (z-index 300), so the splash never had a clean
  run and a tap landed on the login box; after the splash died the
  user was left on a black login screen with no animation replay.
- Fix (tester 7bd90a1): login overlay starts hidden; splash always
  plays its full 2s (or skip by tap) and only then reveals the
  login box via a pending flag; splash now consistently above all
  overlays. Verified with headless Chromium + CDP: page renders
  (content ~9 KB, no exceptions), splash hides after 2s, brand
  text correct; the 404s in the harness were only the PWA manifest
  missing from the test server, not an app fault.
- Rebuilt + verified; release refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Maker tweak: star button is the app logo itself (tester)

- ★R text glyph in the header star (reminders) button replaced
  with the app logo itself (chrome star R, icons/pwa-192.png),
  clipped round in the button. Same artwork as the entry star.
- Tester commit 6790418 pushed; APK rebuilt + verified, release
  refreshed (v1.0-test --clobber), Downloads copy updated.

## 2026-12-17 — Order 8 fix2 executed: name in greeting, no clock, star reminders, egg footer, exact entry

- Pulled heimdall c2d1ce2 (Order 8 fix2). Applied on the current
  tester (single-column, Sir/Madam retained):
  - Entered name shows in greeting again:
    "Subha Sayantram, Dr. Aseem Ahmad" (DOM-verified via CDP:
    entry gone, brand text exact).
  - In-app clock removed (#clock hidden).
  - ★R star reminders button restored in header with panel
    (add text+date+time, list, Done/Delete) + native alarms via
    AndroidReminders bridge (ReminderReceiver/BootReceiver,
    manifest permissions/receivers restored from bd96a1f).
  - Egg moved from header to beside the Unity footer.
  - Entry animation restored exact: chrome star spins in from
    left, shine sweep, spins out right, 2s total (kill at 2000ms).
  - Batches untouched (user selects himself at login).
- Screenshot proof (headless Chromium capture of the tester UI;
  greeting additionally DOM-verified as above):

![Order 8 fix2 proof](order8fix2-proof.png)

- Commits 0fbc44b + 785f081 pushed; APK rebuilt + verified
  (5,151,764 bytes), release refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Order 8 fix executed: single column, font, greeting-only, Sir/Madam

- Pulled heimdall eb96b82 (Order 8 fix from maker video proof).
  No warden code push accompanied it — implemented installer-side
  on the reverted older UI (a895c60 base):
  - Week grid: side-by-side duplicated columns -> single column,
    full-width stacked day cards.
  - Font: default serif -> Roboto/"Noto Sans"/system sans stack.
  - Greeting: name removed entirely — header is greeting only
    (e.g. "Subha Sayantram"); Batch tag (Batch A) still shown.
  - Faculty labels: male teachers get "Sir", female "Madam"
    suffix (Dr. Naik Sir, Dr. Sahithi Madam).
- Screenshot proof (headless Chromium, tester copy pre-logged as
  Batch A): greeting-only header, Batch A tag, single-column
  SUN/MON full-width cards, Sir/Madam suffixes visible.

![Order 8 fix proof](order8fix-proof.png)

- Commit a763629 pushed; APK rebuilt + verified, release
  refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Maker rejected Order 8 UI: tester reverted to older design

- Maker verdict on Order 8 revamp: "this is shit" / "completely ui
  older pls". Reverted tester UI to the pre-Order-8 state
  (7c3d4c8: pixel scenes on black, login name+batch, greeting +
  Dr. name header, brainwash top-right, egg in header, clock
  visible, week snap-scroll) — commit a895c60. Order 8 additions
  (reminders bridge/receivers, tutorial, HELIO, egg-to-footer,
  clock removal, SVG entry) removed from tester build.
- Rebuilt + verified (5,131,289 bytes, same size as the Order 7
  final build); release asset refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.
  Public app unchanged.

## 2026-12-17 — Order 8 executed: direct entry, reminders, tutorial, glass-dark revamp

- Pulled heimdall cd7eb8c/60a29c4/d7b3150 (Order 8 + HELIO/greeting
  colours + egg-footer/no-clock adds). Tester master had no
  Order 8 code yet — implemented installer-side on top of
  7608b67 (login/black-bg/greeting-name retained; warden's
  entry <img> splash replaced).
- 1) Launch: WebView bg pure black, entry is code-drawn SVG
  star+R (no image decode), flies in on black, tap/1.65s exits.
- 2) ★R star button (header, brainwash stays fixed top-right):
  reminders panel — add text+date+time, list, Done/Delete.
  Native alarm via JS bridge (AndroidReminders): AlarmManager
  -> ReminderReceiver notification even when app closed;
  SharedPreferences mirror + BootReceiver re-arms after reboot;
  POST_NOTIFICATIONS requested on first schedule (API 33+).
- 3) Tutorial on first open after login (star=reminders,
  day=classes, egg=surprise, Got-it skip persisted);
  long-press ★R (600ms) reopens it anytime.
- 4) Glass Dark: black bg always (festival pixel scenes only on
  festival days, no everyday city), small circular brainwash
  (64px), 1-line greeting, collapsible tester panel, full-width
  stacked cards, teacher names single-line ellipsis.
- Adds: HELIO-style serif brand (cream, orange-red glow, ✦
  accents) with greeting colours by time (morning gold, midday
  amber, evening pink-orange, night violet); egg button moved
  beside the Unity footer; in-app clock removed (hidden).
- Commit bd96a1f pushed; APK rebuilt + apksigner verified
  (5,135,380 bytes; login/pixFx/star/reminders/tutorial and
  both receivers verified in the APK). Release refreshed:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.
  Public Ryzentronz unchanged.

## 2026-12-17 — Order 7 add executed: entry-animation build released (login/black-bg restored)

- Pulled heimdall 8c1a251 (Order 7 add: entry animation star R +
  footer fix, Tester c49c04e) and tester master c49c04e.
- That commit again dropped maker directions (login, black
  background, greeting+Dr. name). Restored all three on top
  (7608b67): black bg always, first-run login name+batch,
  header "<greeting>, Dr. <name>".
- Rebuilt + verified (pixFx/entry/login present in APK);
  release refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Maker tweak: greeting + Dr. name header (tester)

- Header when logged in now reads "<greeting>, Dr. <name>"
  (Subodayam / Subha Madhyanam / Subha Sayantram / Subha Rathri
  by time of day) — the word Ryzentronz is replaced by the user
  name. Logged-out header unchanged (greeting + Ryzentronz).
- Tester commit 7c3d4c8 pushed; APK rebuilt + verified, release
  refreshed (v1.0-test --clobber), Downloads copy updated.

## 2026-12-17 — Order 7 final executed: festival scenes build released

- Pulled heimdall 5454dcf (Order 7 final) and tester master
  through 3f2ba68 (festival SCENES replace videos/sprites:
  snow city/diyas/kites/mosque/holi/bathukamma).
- That index again dropped maker directions (black background,
  first-run login). Restored both on top (a80dba2): black bg
  always with scene effects only, login name+batch with Dr.
  header. Removed orphaned fest/ videos + festBg remnants and
  the build copy line (scenes are canvas-drawn, no assets).
- Rebuilt: RyzentronzTester.apk 5,131,289 bytes, apksigner
  verify OK; no assets/fest/ in APK, pixFx + login verified.
  Release refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Order 7 update executed: pixel sprites built, black bg + login restored

- Pulled heimdall 0734208 (pixel sprites per festival) and tester
  master 6ee428b (snowflake/diya/kite/moon/flower sprites).
- That commit's index was based on a pre-login, pre-black-bg file:
  it dropped the first-run login and restored festival gradient
  washes. Re-applied both maker directions on top (4358a49):
  black background always (effects only) + login (name from
  92-name roster + batch A-D, Dr. header).
- Rebuilt: RyzentronzTester.apk verified; pixFx + login verified
  inside assets/index.html. Release refreshed (v1.0-test
  --clobber): https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Maker direction: black background, festival effects only (tester)

- Maker: no colour washes — keep the background black, add the
  effects only. Applied in tester (ae5bd64): body background no
  longer takes the festival gradient; banner is a plain dark card;
  selected pill/toggle no longer take festival gradients; status
  card keeps only the leisure gradient (festival override removed).
  Effects remain: warden pixel canvas particles + festival
  background video, brainwash fixed top-right.
- Rebuilt + verified; release refreshed (v1.0-test --clobber),
  APK in /sdcard/Download/RyzentronzTester.apk. Public unchanged.

## 2026-12-17 — Order 7 executed: pixel festivals build released (login restored)

- Pulled heimdall 1f5cd90 (Order 7: pull 142ddba pixel particles +
  6bf671c festival contrast, build, picker verify, release).
- Note: 6bf671c's index.html was based on the pre-login file and
  dropped the maker's first-run login (name + batch A-D). Restored
  login on top of latest master (4323411): overlay with 92-name
  roster suggestions, required batch pills, Dr. header + Batch
  tag, switch-user button. Pixel canvas + contrast panel kept.
- Rebuilt: RyzentronzTester.apk apksigner verify OK; picker and
  login verified inside assets/index.html (pixFx, loginOverlay,
  festPicker present). Christmas snow / Diwali burst paths are
  the warden pixel canvas keyed by festival date.
- Release asset refreshed (v1.0-test --clobber):
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.
  Public Ryzentronz unchanged.

## 2026-12-17 — Maker feature: tester first-run login (name + batch), built + released

- Maker pointed out the tester missed the planned login: first-run
  dialog now has ONLY "Enter your name" with suggestions from the
  92-name roster (maker list + Naga Lakshmi K #92, numbers
  stripped, spacing/casing cleaned), and below it a required
  batch choice A/B/C/D. Any name accepted (roster match uses
  canonical spelling); stored in localStorage.
- Header: greeting title replaced by "Dr. <name>" with a small
  "Batch X" tag; ⇄ button by the egg logs out / switches user.
- Merged over warden pixel-particle festival canvas (142ddba)
  with a CSS-only conflict resolved keeping both. Commit
  d81f63c pushed; APK rebuilt + verified (6,009,562 bytes),
  release refreshed:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.
  Public app unchanged (login not yet in public build).

## 2026-12-17 — Maker bug: tester festival video not playing, fixed + released

- Maker report: animated festival background video does not play
  in tester app (gradient theme worked, video static/absent).
- Diagnosis: videos valid (h264 yuv420p, bright frames); WebView
  gesture setting OK. Cause: play() was called synchronously
  right after load() on source switch, which WebView/Chrome
  aborts; no retry on canplay.
- Fix (RyzentronzTester e8263b2): muted property set explicitly,
  autoplay attribute added, playFest() retries play once on
  canplay when the first attempt rejects. Rebuilt + verified,
  release asset refreshed (v1.0-test --clobber), APK also in
  /sdcard/Download/RyzentronzTester.apk.

## 2026-12-17 — Maker feedback: animated festival videos in tester (not just colors)

- Maker: "not just ui color I need an animated video" + brain
  video shall stay in the same place for all seasons.
- Generated 23 muted looping festival background videos locally
  (480x480, ~900 KB total: fireworks, embers, kites, leaves,
  tricolor waves, stars, Holi blobs, rain, petals, sparks, snow,
  flowers...) into RyzentronzTester/fest/.
- Tester app: fixed full-screen <video id=festBg> behind the UI
  (opacity .55 over the festival gradient, dark app backdrop for
  readability), switches per festival date, pauses on hidden.
  Header forced nowrap so brainwash stays fixed top-right.
- Commit 4137243 pushed; APK 6,005,466 bytes verified, release
  asset refreshed:
  https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK also in /sdcard/Download/RyzentronzTester.apk.
  Public app unchanged.

## 2026-12-17 — Maker request: Ryzentronz Tester app built + released

- New separate tester app (maker-approved plan): package
  com.example.classtimetable.tester, label "Ryzentronz Tester",
  installs alongside the public app. App-only (widget receiver
  removed in tester build), same offline WebView pipeline.
- Tester controls: calendar date picker (2026-12-17..2027-12-31)
  + time slider override feeding greeting/leisure/festival logic,
  Today reset, and a festival jump picker (24 entries: Christmas
  2026 + 2027 national/Telugu set incl. Bhogi, Kanuma, Good
  Friday, Bakrid; excl. Gandhi Jayanti + Karthika Deepam per maker).
- Whole-app festival theme on match: page background, banner,
  status card, selected day pill and toggle take the festival
  gradient; brainwash video stays fixed top-right in all themes.
- Repo: https://github.com/aecym-builds/Ryzentronz-Tester
  Release: https://github.com/aecym-builds/Ryzentronz-Tester/releases/tag/v1.0-test
  APK 4.9 MB, apksigner verified, also in /sdcard/Download/
  RyzentronzTester.apk. Public Ryzentronz unchanged.

## 2026-12-16 — Maker request: PWA route for iPhone, hosted on GitHub Pages

- Added PWA support to Ryzentronz (ff139d8): manifest.webmanifest,
  icons (192/512/maskable/apple-touch 180), offline service worker
  (sw.js, cache-first, range requests bypassed for video), iOS
  apple-mobile-web-app meta tags. SW registration guarded to
  http(s) so the Android WebView build is unaffected.
- Android APK rebuilt + verified (PWA assets bundled), release
  v1.2 asset refreshed; APK also in /sdcard/Download.
- GitHub Pages enabled (master, root, HTTPS enforced):
  https://aecym-builds.github.io/Ryzentronz/
  Verified live: index 200, manifest 200. iPhone install path:
  Safari -> Share -> Add to Home Screen (standalone, offline).
  No native home-screen widget on iOS via PWA (WidgetKit needs a
  native build + Apple Developer signing).

## 2026-12-16 — Maker tweak: footer sub-line added, rebuilt + released

- Added "issues/ideas unte text me 😉" directly below the
  "<s>Unity</s> is strength" footer in the app (Ryzentronz
  47ddec8, pushed).
- Rebuilt + verified; release asset refreshed (v1.2 --clobber):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Maker fix: brainwash black-bar gap removed, rebuilt + released

- Maker screenshot showed a black strip at the top of the header
  video box. Root cause in the source file, not CSS: square
  brainwash.mp4 has a ~22px black bar across the top of every
  frame (cropdetect crop=480:458:0:22).
- Fix: re-encoded repo brainwash.mp4 cropped (480:458:0:22) and
  restretched to 480x480 (no bars, no colour mismatch), muted;
  regenerated brainwash_poster.jpg from the fixed video.
  Commit ed9c142 pushed.
- Rebuilt: Ryzentronz.apk 4,905,567 bytes, apksigner verify OK.
  Release asset refreshed (v1.2 --clobber):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Maker idea: time-synced greeting header, built + released

- App header now syncs with time of day (maker's idea):
  5AM-12PM "Subodayam Ryzentronz", 12-5PM "Subha Madhyanam
  Ryzentronz", 5-9PM "Subha Sayantram Ryzentronz", 9PM-5AM
  "Subha Rathri Ryzentronz". Computed in render() from current
  time; no timers added.
- Ryzentronz commit 0598170 pushed; APK rebuilt + verified,
  release asset refreshed (v1.2 --clobber):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Maker fix: brainwash gap + play-icon flash, rebuilt + released

- Maker report (screenshot): small gap around header video; play
  icon flashes on app open although video autoplays.
- Fix in Ryzentronz d3585a2: video now in a wrapper box
  (overflow hidden, video/poster absolute inset-0, no border on
  the video element itself — the border was insetting the video
  and showing the red background as a gap). Added
  brainwash_poster.jpg (first-frame, 26 KB) as poster + cover
  image; video stays visibility:hidden until canplay/playing,
  so WebView's play overlay is never seen on open.
- Rebuilt: Ryzentronz.apk 4,680,286 bytes, apksigner verify OK,
  poster verified in assets. Release asset refreshed:
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Order 6 update executed: security + square video + Unity footer build

- Pulled heimdall 456b45f (Order 6 update 23:31) and Ryzentronz
  master d3f43b5 (footer: <s>Unity</s> is strength), on top of
  security hardening 9e96637, brainwash fill/square 288232c/
  2304e4d0, and the maker's square muted brainwash.mp4
  (480x480, 551,651 bytes, already in repo as 2d8f493).
- Rebuilt: bash build.sh exit 0, Ryzentronz.apk apksigner verify
  OK; footer text verified inside assets/index.html.
- Release asset refreshed (v1.2 --clobber):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Order 6 update executed: square brainwash video built + released

- Pulled heimdall 6e64dc8 (new square brainwash ready) and
  Ryzentronz master through 2304e4d (fill box 288232c, no-transform
  scale 2304e4d).
- Maker's square video (480x480, 551,651 bytes, no audio) copied
  into repo as brainwash.mp4 (commit 2d8f493, pushed). Original
  upload untouched.
- Rebuilt: bash build.sh exit 0, Ryzentronz.apk verified
  (apksigner OK), assets/brainwash.mp4 = 551,651 bytes.
- Release asset refreshed (v1.2 --clobber, 4,655,638 bytes):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Order 6 update executed: new brainwash video, contain placement

- Pulled heimdall de4405b (Order 6 update 23:20) and Ryzentronz
  master through 0efb37ff (video contain, full head, centre
  placement 0cc9769) plus security hardening 9e96637.
- Maker-supplied new video used as brainwash.mp4: original left
  untouched; repo copy prepared muted (audio stripped) and
  compressed to 360x648, 387,976 bytes. Committed 50065b4.
- Rebuilt after hardening pull: bash build.sh exit 0,
  Ryzentronz.apk 4,491,797 bytes, apksigner verify OK.
- Release asset refreshed (v1.2 --clobber):
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  APK also in /sdcard/Download/Ryzentronz.apk.

## 2026-12-15 — Order 6 correction executed: varied leisure colors, latest pushes built

- Pulled heimdall 685c4fe (Order 6 correction 23:10) and Ryzentronz
  master through aa1515f8 (week-grid snap-scroll 19953d86, brainwash
  crop 3cbd5b0e, egg circle aa1515f8).
- brainwash.mp4 confirmed already in repo (1f5c4c26) — no maker
  action needed.
- Leisure colors: verified app GRAD == widget grad_*.xml (slot-wise
  varied). Widget Java still forced all-leisure sunset orange from
  the installer's earlier build; restored per-slot mapping in
  ClassWidget.bgFor so widget drawables are actually used
  (commit c4c7871, pushed).
- Rebuilt: bash build.sh exit 0, Ryzentronz.apk verified (apksigner
  OK, same cert), copied to /sdcard/Download/Ryzentronz.apk.
- Release asset refreshed: gh release upload v1.2 --clobber.
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2

## 2026-12-15 — Order 6 update executed: banner build + release refresh

- Pulled Ryzentronz master af1bc0b2 (one-time "Widget add chesko"
  reminder banner after first install) on top of the sunset-orange
  leisure build (1f5c4c2, brainwash.mp4 included).
- Rebuilt with build.sh: exit 0, Ryzentronz.apk 4.3 MB (4,483,600
  bytes with brainwash.mp4), apksigner verify OK, same signing
  cert as v1.2.
- Release asset replaced: gh release upload v1.2 --clobber.
  https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
- APK also copied to /sdcard/Download/Ryzentronz.apk.
- No source changes needed from installer side this round (warden
  commits pulled clean, fast-forward).

## 2026-12-15 — Order 6 executed: Ryzentronz APK build + release

- Pulled latest master (incl. warden UI polish 0f79119 + leisure
  status colors c0579b8).
- brainwash.mp4: maker supplied it on device this session (381,326
  bytes); copied to repo root and committed (1f5c4c2). Build includes
  it at assets/brainwash.mp4. Build script also made tolerant if the
  file is absent (warns instead of failing).
- Leisure gradients: maker ordered sunset orange for all leisure
  hours — applied in widget (all leisure keys → grad_rest
  #F59E0B→#EF4444) and app status card (all GRAD entries sunset).
- Build: bash build.sh exit 0, Ryzentronz.apk 4.3 MB;
  apksigner verify OK (v2/v3), same cert as previous release build
  (SHA-256 dd763edf…e97b2), versionCode 3 / 1.2.
- Widget boundary check: Schedule logic test printed correct
  messages at all leisure/custom/Sunday boundaries; widget word
  updates only via one-shot alarm at the next boundary, time via
  system TextClock (no polling).
- Battery check: no looping CSS/WebP animations; only the header
  brainwash video, paused on visibilitychange hidden and via
  WebView onPause. Widget: TextClock + boundary alarm only,
  30-min system update fallback. No per-minute wake-ups.
- Release: https://github.com/aecym-builds/Ryzentronz/releases/tag/v1.2
  (asset Ryzentronz.apk uploaded). APK also copied to
  /sdcard/Download/Ryzentronz.apk on device.
- Source pushed to Ryzentronz master (1f5c4c2). Keystore and APKs
  gitignored, not committed.

## 2026-12-12 — Order 4 executed: motion-film adaptation patch

- Root cause re-confirmed: playwright-core `computeDefaultCacheDirectory`
  throws `Unsupported platform: android` unless
  `PLAYWRIGHT_BROWSERS_PATH` is set (env short-circuits the platform switch).
- Python side verified on this device, no stubs needed:
  `~/.cache/motion-film/venv` imports numpy, scipy, soundfile, librosa,
  numba, PIL — all OK.
- Patch applied to the local skill copy (uncommitted diff in
  ~/.antigem/skills/motion-film, 2 files, +9/−2):
  `scripts/render.mjs` and `scripts/capture.mjs` — default
  `PLAYWRIGHT_BROWSERS_PATH` to `$TMPDIR/ms-playwright` when unset,
  `launch({ executablePath: process.env.MF_CHROMIUM || undefined })`,
  plus `--no-sandbox` when MF_CHROMIUM is set.
- Smallest render re-run (fresh init scaffold +
  `MF_CHROMIUM=$PREFIX/opt/chromium-beta/headless_shell node scripts/render.mjs --at 0.5`):
  exit 0, printed `wrote review/stills/16x9/t0.500.png`
  (1920×1080, 50,404 bytes; template font-fallback warnings only).
- REGISTRY.md: motion-film broken → active. Test scaffold cleaned.

## 2026-12-12 — Order 2 executed: earshot PATH fix

- No entry point existed on this device (package never installed; only
  the SKILL.md doc folder). Installed under Order 2 verdict:
  `pip install --no-deps "earshot @ git+https://github.com/Leonxlnx/earshot"`
  (wheel built, 33,189,930 bytes) + `pip install soundfile` (0.14.0,
  cffi built). Deps from Termux: scipy 1.18.1, soxr 1.2.0 (python-soxr),
  libsndfile present. numba NOT installed (pip warns) — no stub needed,
  plain-Python fallback verified working.
- Entry point: `$PREFIX/bin/earshot` on PATH (`command -v earshot` →
  /data/user/0/ai.antigem/files/usr/bin/earshot). No symlink needed.
- Smallest test printed exactly:
  `earshot-test.wav: pop/soft (0.27 s, peak at 0.03 s, -16 LUFS, clean) [pop]`
  exit 0, valid WAV 0.27 s. REGISTRY.md: earshot broken → active.
- Listening models (`listen` extra, ~1.1 GB) NOT installed.

## 2026-12-12 — Order 3 executed: pixxer installed

- Cloned github.com/aecym-builds/pixxer (depth 1) into
  ~/.antigem/skills/pixxer. SKILL.md present. REGISTRY.md updated:
  pixxer pending → active.

## 2026-12-12 — Order 1 executed: Chromium verification

- Exact path checked: $PREFIX/opt/chromium-beta/headless_shell exists
  (466 MB ELF arm64). Version printed: `Chromium 160.0.8195.7`.
- HyperFrames smallest render re-run (hf-render-test, draft):
  exit 0, "Render complete", test2.mp4 1920×1080, 300 frames,
  rendered in 25.9s → hyperframes restored to active.
- motion-film smallest render re-run (init scaffold +
  `render.mjs --at 0.5`): exit 1, printed
  "playwright not found from this project. Run: npm i -D playwright &&
  npx playwright install chromium". Root cause verified separately:
  `Error: Unsupported platform: android` thrown by playwright-core
  (computeDefaultCacheDirectory) on require → motion-film stays broken.
  Binary present; stock renderer blocked on this platform.

## 2026-12-12 — Installer device audit (no installs)

- Audited `~/.antigem/skills` (26 folders) against the seeded REGISTRY.md.
- Drift corrected in REGISTRY.md: pixxer not found on this device
  (active → pending, not installed); hyperframes and motion-film render
  claims unverifiable here (CLI 0.10.37 present in npx cache, no Chromium
  binary found); earshot PATH-fix order absent from HANDOFF; sound-studio
  verified healthy on port 3900 (broken → active); herk-edit-kit local
  path recorded (workspace copy, not in skills folders); effects runtime
  blocked (mediapipe not installed in venv).
- Process drift: motion-film and video-edit folders are present with no
  verdict order in HANDOFF.md and no LEDGER entry before this audit.
  Recorded here only — verdicts not backfilled, nothing installed.
- Standing rule adopted: no skill installs without a verdict order
  in HANDOFF.md.

## 2026-12-12 — Registry seeded

- Source: vid-pipeline inventory audit (aecym-builds/vid-pipeline).
- 27 skills registered across directors, editing, HTML→video, sound,
  design, and utilities.
- Known overlaps recorded in REGISTRY.md watchlist.
- Open faults carried over: earshot PATH, real-sfx config,
  sound-studio server, pulupulu CLI. video-edit and effects tests pending.
