# Handoff — install orders

The skill verifier writes orders here. The installer agent pulls, installs only what is named,
and reports in `LEDGER.md`. No order, no install.

## Open orders

### 2026-12-12 — Order 1: Chromium verification (disputed audit finding)

The audit marked hyperframes + motion-film **broken**: "no Chromium
binary exists on this device." The verifier holds contrary evidence
from today: chromium-beta installed from x11/tur repos, binary at
`$PREFIX/opt/chromium-beta/headless_shell`, motion-film render
1920×1080 exit 0, HyperFrames render test passed.

Installer: check that exact path, print its version, re-run the
smallest render for each. Report exactly what printed in LEDGER.md.
If proven, restore both to **active** in REGISTRY.md. If the binary
truly is absent, say so with the paths you checked.

### 2026-12-12 — Order 2: earshot PATH fix

Verdict: already registered, repair ordered. Locate the earshot
entry point, symlink it into `$PREFIX/bin` so plain `earshot` works.
Numba does not build on this Python; use Termux packages / stub if
needed. Test with the smallest sound generation. Report in LEDGER.md,
update REGISTRY.md status.

### 2026-12-12 — Order 3: pixxer install

Verdict: registered, missing on device, install approved. Clone
github.com/aecym-builds/pixxer into the skills folder. Report in
LEDGER.md, set REGISTRY.md status to active on success.

### 2026-12-12 — Order 4: motion-film adaptation patch

Orders 1–3 executed and reported; ledger accepted. Motion-film
finding accepted with correction: the render proven today used the
adapted path, not stock. Playwright's stock require refuses Android.

Installer: apply the adaptation — point Playwright at
`$PREFIX/opt/chromium-beta/headless_shell` via executablePath
(MF_CHROMIUM), Termux python-scipy, numba/librosa stubbed, as
recorded in the vid-pipeline inventory. Re-run the smallest render.
Report exactly what printed in LEDGER.md. Restore **active** if
proven; if the patch cannot be re-applied, state why.

### Order 6 — Ryzentronz APK build + release (2026-12-15)

Maker's timetable widget app: github.com/aecym-builds/Ryzentronz (Java
WebView app + home-screen widget, master). Warden pushed UI polish
2026-12-15 (commit 0f791195): brain-wash animation in app header
(muted loop, pauses in background), 7 day pills fit, week grid fits
without cut, class cards show time, status card shows leisure line.

Pending, installer side:
1. brainwash.mp4 (381 KB, muted, 360p) is NOT in the repo yet — warden
   cannot push binary. Maker has the file; add it to repo root.
   build.sh already copies it into assets.
2. Pull latest master, run build.sh, verify APK installs and widget
   updates only at slot boundaries.
3. Upload the APK to GitHub Releases of aecym-builds/Ryzentronz.
4. Report release link + battery check in LEDGER.md.

Order 6 update 2026-12-15 22:57 IST: two more warden pushes to
Ryzentronz master — c0579b89 leisure colors in app status card
(matching widget gradients), af1bc0b2 one-time "Widget add chesko"
reminder banner after first install (localStorage, dismiss once).
Pull latest master before building; brainwash.mp4 still maker-side.

Order 6 correction 2026-12-15 23:10 IST: brainwash.mp4 IS in repo
(1f5c4c26), maker need not add it. Leisure colors: slot-wise varied
gradients in BOTH widget drawables and app status card (verified
repo grad_*.xml match app GRAD). Later warden pushes: 19953d86 week
grid snap-scroll fix, 3cbd5b0e brainwash crop down, aa1515f8 egg
icon circle. Pull latest master, build, APK to Releases.

Order 6 update 2026-12-15 23:20 IST: maker says all good except
video. Warden pushed 0efb37ff video contain (full head, no crop) and
placement shifted toward center. Maker is sending a NEW video file;
use that one (replace brainwash.mp4, muted, compressed) when it
arrives. Then pull latest, build, APK to Releases.

Order 6 update 2026-12-15 23:27 IST: maker sent NEW brainwash video.
Warden prepared square muted version: 480x480, 553 KB, no audio,
file name brainwash.mp4 (maker has it from chat). Replace repo
brainwash.mp4 with this file, pull latest master, build, release.

Order 6 update 2026-12-15 23:31 IST: latest warden pushes to
Ryzentronz master — 9e96637e security hardening (no backup/cleartext,
WebView locked to assets), 288232c0/2304e4d0 brainwash fill/square,
d3f43b57 footer "<s>Unity</s> is strength". New square muted
brainwash.mp4 (480x480, 551 KB, brain full in frame) with maker;
replace repo file with it. Pull latest, build, APK to Releases.

Order 7 (2026-12-17): Ryzentronz-Tester — pull latest master
(142ddba pixel festival particles + 6bf671c festival contrast:
dark glass panel, opposite text). Build RyzentronzTester.apk with
build.sh, verify festival jump picker (Christmas pixel snow,
Diwali bursts), upload APK to Ryzentronz-Tester Releases,
report in LEDGER. Public Ryzentronz unchanged.
Order 7 update: latest Tester commit 6ee428b — pixel SPRITES per
festival (snowflake/diya/kite/moon/flower/flame, own motion each),
replacing generic falling squares. Pull that, build, release.
Order 7 final: Tester 3f2ba68 festival SCENES (snow city/diyas/kites/
mosque/holi/bathukamma/temple/peacock/flag), old fest videos+sprites
removed. Pull, build Tester APK, release, LEDGER.
Order 7 add: Tester c49c04e entry animation star R + footer fix.
Rebuild APK, release, LEDGER.

## Order 8: Tester direct entry + reminders + tutorial + UI revamp
1. Launch: pure black splash, NO white icon box. Entry star animation
   starts first frame, code-drawn (SVG/CSS), no image decode lag.
2. Star R button in header: reminders panel (add text+date+time, list,
   done/delete). Native Android alarm -> notification at set time even
   when app closed. JS bridge from WebView.
3. Tutorial on first open: star=reminders, day=classes, egg=surprise,
   skip; long-press star reopens.
4. UI revamp Glass Dark, NO pixel city everyday bg (black; festival
   scenes only on festival days): small circle head, 1-line greeting,
   tester panel collapsible, full-width cards, teacher names no wrap.
Build Tester APK, release, LEDGER report with proof.
Order 8 add: app name in HELIO-style glowing serif font (cream letters,
orange-red glow, star accents). Greeting colour by time: Subha
Madhyanam warm amber, morning gold, evening orange-pink, night violet.
Order 8 add: remove egg from header, place beside footer Unity is
strength (strikethrough preserved). Remove in-app current-time clock.
Order 8 FIX (user video proof): UI side-by-side duplicated columns ->
single column. Default browser serif font -> real app font stack.
Greeting: remove name entirely ("Subha Sayantram" only), Batch A.
Faculty: male = Sir, female = Madam (Dr. Naik Sir, Dr. Sahithi Madam).
Screenshot proof in LEDGER before release.
Order 8 FIX2 (user screenshot proof): entered name not showing in
greeting -> show it. Remove in-app clock (came back). Star R reminders
button missing -> add. Egg still in header -> move beside footer Unity
is strength. Entry animation was changed -> restore exact: star spins
in left, shine sweep, spins out right (2s). DO NOT touch batches;
user selects batch himself. Screenshot proof before release.
Order 9 BUILD ONLY: Doom builds all code now. AntiGem: pull Tester
89059ba, compile APK + native notification bridge + black splash
(no white icon box), release, LEDGER. Do NOT redesign UI/animation,
do NOT touch batches.
Order 9 add: Tester 30380b9 CSS star entry. App logo = same star R,
black bg, no white box. At build time, ask user before finalising logo.
Order 9 final: add entry.mp4 (Doom star video: spins in left, shine,
spins out right, 2s, black) as app asset, play on open then reveal.
Native: WebView textZoom=100, no overview zoom; SCHEDULE_EXACT_ALARM
with inexact fallback (no crash), POST_NOTIFICATIONS runtime, channel,
setExactAndAllowWhileIdle. Logo star R black, ask user at build time.
Order 10 FIX ALL 12 (video proof): no white splash; entry animation
AS-IS native (star spin-in/shine/spin-out, no video player/play button);
login persists; tester panel collapsible small; week cards no cut;
single reveal not pieces; app logo + reminder = star R black bg;
theme full screen no border draw. Screenshot proof before release.
Order 10 CORRECTION (overrides Order 9): NO entry.mp4, NO video player.
Native star animation AS-IS. After animation, tap -> elements reveal
one-by-one. Pull latest Tester master first (53d80e0+).
Order 11 STRICT FINAL: animation AS-IS chrome star R spin-in/shine/
spin-out, DO NOT redesign, no flat star, no video player. No white
splash. Tutorial once only. Login persists. Tester panel small.
App+reminder logo star R black. Theme full screen no borders.
Screenshot proof or NO release.
Order 12: pinch zoom OFF, normal scroll/buttons, bottom nav app feel,
welcome tutorial setup once only. Pull latest Tester, build, release.
Order 13: glass bottom nav Week/Day list/Star R reminders. No black-
white PNG icon before animation; direct animation. Zoom off native
exact lines, welcome setup once. Pull latest Tester, build, proof.
Order 14 COMPLETE FINAL (all, no corrections after): pull latest
Tester master. Entry chrome star R animation AS-IS native, no video
player, no white/black PNG icon before, direct animation, tap reveal
one-by-one. Glass bottom nav Week/Day list/Star R reminders. Greeting
top, name below, batch small (user selected). Zoom OFF native, normal
scroll/buttons, app not webpage. Welcome setup once. Login persists.
Tester panel small. Theme full screen no borders. Brainwash small
circle, egg beside Unity. Alarm+notification logic. Logo star R black.
Screenshot proof or no release. Batches untouched.
Order 15 COMPLETE: pull latest Tester. Remove black-white PNG splash
icon completely, direct animation. Glass UI smooth polished. Bottom
nav star R logo, wider bar. All Order 14 rules stand. Proof or no release.
Order 16 COMPLETE: pull latest Tester. Nav slide-to-move. Top star
removed. Reminders tap asks POST_NOTIFICATIONS permission. All prior
rules stand. Proof or no release.
Order 17 COMPLETE: pull latest Tester. POST_NOTIFICATIONS request on
install AND reminder set. Update check on app open: new version prompt
+ notification, tap downloads APK (not silent). Smooth nav, no tap
rectangles. All prior rules. Proof or no release.
Order 18 COMPLETE: pull latest Tester+main. Permission 1st open.
Welcome setup once persistent. Reminder notification app closed.
Main: remove tester code/text, download symbol beside brainwash,
tap=update check; update=new version show + notification, tap
downloads APK install prompt; no update exact: Nenu inka bunk kotaledhu
All prior rules. Proof or no release.
Order 19 COMPLETE: pull latest. Remove welcome tutorial completely.
Login title exact: Welcome Ryzentronian. Anonymous ping once first
open only. All Order 18 rules stand. Proof or no release.
Order 20 COMPLETE: notification code proper, tester button/bar gone
in this update, welcome tutorial gone, Welcome Ryzentronian, ping
once, update in-app. All prior rules. Proof or no release.
Order 21: download symbol tap must respond: update check, banner or
exact no-update text. Notification tap works, keep. All prior rules.
Order 22 COMPLETE: main tester option complete remove, download
symbol shifted to that place, tap works update check. All prior rules.
Order 23 COMPLETE (one order, no correction orders after):
Pull latest Ryzentronz main + Tester. Build MAIN v2.3.

Root causes checked in live main index.html (commit 33070e2):
1. CUR_VER='2.1' inside the v2.2 build, so update check always
   reports "New version v2.2 available" and the banner never goes.
2. The option beside download is switchBtn (⇄). It is still in
   main index.html and shown when a user is logged in.

Fix exactly:
1. Remove switchBtn (⇄) completely from main: button, its display
   logic, and its click handler. No tester/switch option anywhere
   in main UI. Login persists as before; batches untouched.
2. Move download symbol ⬇ into that rightmost place beside
   brainwash. Tap on ⬇ ONLY runs update check. No automatic
   update check, banner, or notification on app open (remove any
   native auto-check from earlier orders).
3. Set CUR_VER='2.3' to match this release tag v2.3. Banner hidden
   by default. After ⬇ tap: newer release -> banner + notification,
   tap notification/banner downloads APK with install prompt;
   no newer release -> exact line: Nenu inka bunk kotaledhu
   After updating to the latest version, banner must not show.
4. Ping: once-only anonymous ping already in code (ryz_pinged).
   Verify it fires once on first open; do not add a second ping.
5. All prior rules stand: direct star R entry, no splash icon,
   glass nav slide, reminders + permission 1st open, Welcome
   Ryzentronian, no tutorial, zoom off, egg beside Unity.

Proof or NO release: screenshot of header showing brainwash + ⬇
only (no ⇄), screenshot after ⬇ tap showing exact no-update line
on v2.3, grep proof switchBtn=0 and CUR_VER matches tag.
Report in LEDGER with version, commit, proof.
Order 24 COMPLETE: widget polish, offline timetable cache, smooth
optimisation all phones, low battery consumption. No class reminder.
All prior rules. Proof or no release.
Order 25 COMPLETE: install diagram-design skill.
Verdict: NEW. No installed skill turns text/ideas into clean
diagrams, flowcharts, maps, timelines. pixxer is pin design,
not diagrams.
Source: github.com/cathrynlavery/diagram-design (MIT, free).
Install the skill folder into the usual skill locations so
OpenCode can use it. No keys, no paid services.
Proof: make one small test diagram (any simple flowchart),
report the file path and skill folder line count in LEDGER.
Register diagram-design in REGISTRY.md as active after proof.

### Order 28 — Tailscale install + Doom bind, then close the relay diagnostic (2026-12-28)

Companion is now **v3** (was v2) with two new transports; full detail,
exact test output and the wire format are in LEDGER.md and
`phone-bridge/CONTRACT.md`. Built and proven: loopback API, the 8765
Doom server (auth, routing, fail-closed bind policy) and the Worker
relay end to end — a real tap executed by the phone and returned as
`{"text":"Refresh status","x":705,"y":2295,"method":"action_click"}`.

Three things remain, in order:

1. **Install Tailscale on the phone** — *user action, not installable by
   the agent.* No `tailscale0` interface exists, so the Doom server
   refuses to start (`no Tailscale interface (tailscale0) - Doom server
   NOT started`). After it is installed and signed in: tap **Refresh
   status** in the Vextor app, or
   `POST /doom_bind {"ip":"auto"}` on 127.0.0.1:39218. Then verify
   `GET /health` on the Tailscale IP:8765 returns
   `"doomServer":8765` and a non-empty `doomBind`. Report the Tailscale
   IP in LEDGER.md. Never bind `0.0.0.0`, never a carrier address —
   `/doom_bind` refuses anything that is not loopback or a tailscale
   address, and that check must stay.

2. **Close the open diagnostic.** An external AI reported *"command
   reached, but the phone sent no result."* Not isolated yet. Run
   `phone-bridge/CONTRACT.md` step A —
   `curl -s -H "X-Bridge-Token: <loopback token>" http://127.0.0.1:39218/relay`
   — and read `lastError` / `lastAt`. Non-empty `lastError` means the
   phone failed to POST; empty with `lastAt > 0` means it posted and the
   Worker rejected it. Then step B, `GET /log`: status stuck `pending`
   means the `/poll` response shape did not match §2 of the contract
   (must be the flat `{id, ai, cmd, params}` object). Report the exact
   line in LEDGER.md.

3. **Deploy the Worker for real** — `phone-bridge/DEPLOY.md`. Needs the
   user's Cloudflare login; no key is committed to this repo. Secrets are
   `DOOM_KEY`, `CHATGPT_KEY`, `CLAUDE_KEY` (make these up, one per AI so
   each revokes alone) and `PHONE_SECRET` (**copy it from the app's
   *Copy phone secret* button** — it must match what the phone already
   holds). Never print any of them in chat or logs.

Companion build/install note for whoever picks this up: `pm install`
fails from this sandbox (`system server has no access to read file`),
and `/data/local/tmp` is not writable. Use
`adb -s 127.0.0.1:5555 install -r out/a11y-bridge-v3.apk`, which works.

Order 28 addendum (2026-12-29): app name for this version is
**Vextor**. Launcher label "Vextor", icon: green branching tree canopy, black horned silhouette with
glowing green eyes on throne, dark green mist, tentacle curves,
rounded square, no text (user supplied reference pic, draft
approved; binary icon not in repo, recreate from this spec or ask
user for the pic). Keep package id unchanged so upgrade installs
over v3.

Order 28 status 2026-12-29: companion v4 **Vextor** built, installed and
`/health` confirmed (`"name":"Vextor","version":4`) with the new icon and
renamed package label; semantic-first endpoints live (see LEDGER.md).
All v4 items were device-verified on 2026-12-29 with the bridge back on:
`test_v4.py` 20/20 PASS, plus `expectGone` positive/negative and relay
pending-result persistence across a force-stop/relaunch (see LEDGER.md).
Companion-only scope from here; obsolete bridge/patch work is removed.

### 2026-12-29 — Orders 25, 27, 28 DROPPED by user
User dropped Order 25 (Diagram Design), Order 27 (CapCut 10
projects), Order 28 (Vextor v4) on 2026-12-29. Do not build,
do not report, do not revive unless user re-orders.

Update 2026-12-29: user turned the bridge back on and asked to finish
the pending v4 checks; those ran and passed (see LEDGER.md). Checking
closed; no new build or order revived.

### 2026-12-29 — Order 29: AI Brain video with Reanimate skill

Make a proper 20-second video of the AI Brain website using the Reanimate skill.

- Brain link: https://withered-dream-f62f.uchihahattori07.workers.dev
- Skill: github.com/NiazMorshed2007/reanimate — install it and use its capture workflow.
- Use the website visuals exactly as they are. Do not change colours, layout, or design.
- No screenshot slideshow. Proper animation capture only.
- Show all 4 modes: Cortex, Andromeda, Genome, Singularity.
- Show a tap opening a memory panel.
- Output: 720x1280, 20 seconds, MP4.
- Verify frame by frame before reporting. Report in LEDGER.md with the output path.

## Order 30 — Ryzentronz January 2027 clinicals update (corrected)

Update Ryzentronz (aecym-builds/Ryzentronz) for January 2027.
Clinicals only change. Time 9:30-11:30 AM on clinic days below.
Show clinical teacher/Camp by the user's selected batch:
A (1-22), B (23-45), C (46-68), D (69-91).
Jan 14, 15, 26 have NO clinicals (holidays) — do not show clinicals those days.
Keep all other classes, UI, widget, animations exactly as-is.
No class reminder. Compile APK, update release/latest link, report version.

Date | A | B | C | D
2027-01-04 | Jayanthi mam | Nagasree mam | Camp | Camp
2027-01-05 | Veerendra sir | Priyanka mam | Sahithi mam | Suchitra mam
2027-01-07 | Sravya mam | Shamna mam | Suchitra mam | Rahena mam
2027-01-08 | Jayanthi mam | Praveen sir | Priyanka mam | Rahena mam
2027-01-11 | Camp | Camp | Nagasree mam | Jayanthi mam
2027-01-12 | Suchitra mam | Veerendra sir | Priyanka mam | Sahithi mam
2027-01-18 | Nagasree mam | Jayanthi mam | Camp | Camp
2027-01-19 | Sahithi mam | Suchitra mam | Veerendra sir | Priyanka mam
2027-01-21 | Suchitra mam | Rahena mam | Sravya mam | Shamna mam
2027-01-22 | Priyanka mam | Rahena mam | Jayanthi mam | Praveen sir
2027-01-25 | Camp | Camp | Jayanthi mam | Nagasree mam
2027-01-28 | Shamna mam | Suchitra mam | Rahena mam | Sravya mam
2027-01-29 | Praveen sir | Priyanka mam | Rahena mam | Jayanthi mam

Verify: Jan 4 batch A shows Jayanthi mam, batch C shows Camp;
Jan 14/15/26 no clinicals; Jan 29 batch D shows Jayanthi mam.
Screenshot proof.
