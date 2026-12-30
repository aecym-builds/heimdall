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

### 2026-12-13 — Order 5: CapCut AI Bridge — decision requested (second opinion)

Verifier is forwarding this session's state for a verdict. The maker asked
"send this to heimdall" after I stopped a build. Facts, not a verdict:

- Goal: link CapCut (Android, com.lemon.lvoverseas) to this AI. Achieved via
  a Morphe patch bundle (AI Bridge + Remove update popup; provider popup patch
  isolated — it killed editor import in v7, excluded in current build) that
  injects a localhost generic bridge (127.0.0.1:39217) into CapCut.
  Generic primitives live: ping, screen/buttons read (with cx,cy), tap by name,
  tapxy, swipe, type, key, back, wait, launch w/ MediaStore URI resolve.
- Working build: CapCut 20.4.0, bridge v6. Proven on device: editor import
  from a clip, all 12 editor tool taps, screen text read. Client:
  ~/projects/capcut-ai-bridge/capcut_ai.py + explore_tools.py.
- Blocked: adding text/captions via UI. The text field is a custom
  InfoStickerEditorView that ignores synthetic key/paste events; tap-by-name
  on "Add text" crashed the process once, tapxy works. A file-primitive
  build (draft JSON) was started, then stopped: drafts are in CapCut's private
  sandbox, the format is a moving target, and a sample draft still needs the
  maker to tap/type in the UI — so it does not remove their involvement.
- 20.5.0 build from the maker's APKMirror .apkm exists but home taps crash
  (density-split resources); maker chose to revert to the older working build.
  Paid-feature unlock was requested and refused (no Pro bypass included).
- Files: ~/projects/capcut-ai-bridge/{README-RE.md,FEATURE-STUDY.md,
  EVALUATION-aseem-edit.md,LEDGER.md,patches-1.0.0.mpp,capcut_ai.py}.
  Morphe patch source: ~/projects/capcut-morphe-patches.

Request: issue a verdict — (a) register this bridge/Morphe toolchain as NEW
in REGISTRY.md (no installed skill patches APKs or drives CapCut), or (b) park
it as project-specific tooling, and decide the open build question: finish the
file-primitive build or keep the current clip-sender build as-is. Log the
verdict in LEDGER.md. Nothing was installed by this handoff.

### Order 5 — CLOSED 2026-12-13

Verdict issued in LEDGER.md: registered NEW in REGISTRY.md
(capcut-ai-bridge, active); keep current build, file-primitive
build stays stopped.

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

Order 26 COMPLETE (one order, no corrections after): CapCut companion
gesture layer. Phone-only, Shizuku + Accessibility. Timeline scrolling
fails because basic `input swipe` is too robotic. Add smooth MotionEvent
injection to the companion app / CapCut AI bridge project:

1. Dependencies: dev.rikka.shizuku:api:13.1.5 and
   dev.rikka.shizuku:provider:13.1.5. Manifest: ShizukuProvider with
   authorities ${applicationId}.shizuku, multiprocess=false,
   exported=true, permission INTERACT_ACROSS_USERS_FULL.
2. AIDL IGestureService: swipe(x1,y1,x2,y2,durationMs,screenW),
   pinch(cx,cy,startDist,endDist,durationMs,screenW),
   destroy() = 16777115.
3. GestureService : IGestureService.Stub() runs INSIDE the Shizuku
   UserService (shell process) — injection does not work from the app
   process. Get IInputManager by reflection: ServiceManager.getService
   ("input"), then android.hardware.input.IInputManager$Stub.asInterface.
   injectInputEvent(event, 0), recycle after.
4. swipe: clamp both x values to 15%–85% of screen width (avoid edge
   Back gesture). ACTION_DOWN, then ACTION_MOVE every ~12ms with
   smoothstep easing t*t*(3-2t) interpolation, then ACTION_UP.
   MotionEvent.obtain with PointerProperties (TOOL_TYPE_FINGER),
   PointerCoords pressure=1 size=1, source SOURCE_TOUCHSCREEN.
5. pinch: two pointers at cx±dist/2 (x clamped 15%–85%). ACTION_DOWN
   (pointer 0), ACTION_POINTER_DOWN (index 1 shifted), ACTION_MOVE
   steps every ~12ms easing startDist->endDist, ACTION_POINTER_UP
   (index 1), ACTION_UP (pointer 0).
6. App side: Shizuku.UserServiceArgs(ComponentName(pkg,
   GestureService)), daemon(false), processNameSuffix("gesture"),
   version(1); bindUserService; call swipe/pinch only on a background
   thread. Request Shizuku permission first if not granted.
7. Keep it simple, single CapCut version target, no rebuild-per-feature:
   generic swipe/pinch primitives only.

Proof or report failure exactly: in CapCut, slow timeline swipe
(0.75W -> 0.25W at timeline height, 600ms) scrolls smoothly; then
pinch (200 -> 600, 400ms) zooms the timeline. Report result, files
changed, and any exact error in LEDGER.md.

Order 27 COMPLETE (one order, no corrections after): run the 10-project
CapCut function audit with exactly 5 footages. Each footage is used for
exactly 2 projects — do not add more footage, do not reuse one footage
for a third project. Footage is supplied by the maker on device;
audio and voice are separate assets, not footage.

Footages:
A. Long train-station clip (~4 min, landscape)
B. Night-drive action clip (Kolkata streets, fast motion)
C. Train-in-city slow-motion clip (~1 min)
D. Vertical night-train clip (9:16)
E. Foggy train + full-moon photo (still image)
Separate assets: Montagem Alquimia audio file; 1-minute voice-line
audio (48s narration, "The last train to nowhere... Next stop: yours").

Mapping — which footage for what:
1. Import/setup — Footage A. Import A + Alquimia audio, set 9:16,
   confirm both land on the timeline.
2. Timeline nav — Footage A again. Scrub playhead to 0:22 and 0:30
   with the companion gesture layer; report tvPlayProgress reached.
3. Cutting — Footage B. Split on the strongest motion/beat points;
   report exact split timestamps.
4. Speed/curve — Footage C. Slow-mo before a pass, speed ramp after;
   report curve values used.
5. Text/captions — Footage D. Add "THE LAST TRAIN TO NOWHERE" then
   "NEXT STOP: YOURS", Anton-style bold text, purple/blue glow attempt;
   report if font/style is offline- or Pro-gated, exactly.
6. Filters/adjust — Footage C again. Glow filter + auto-grade,
   before/after frame paths as proof.
7. Audio panel — Footage E (photo as visual) + voice-line audio +
   Alquimia under it at lower volume. Report volume levels set.
8. Overlay/stickers/background — Footage E again. Photo as background,
   one moon/sticker overlay placed and scaled; report node proof.
9. Effects/transitions — Footage B again. Flash, shake, RGB-split
   attempts between cuts; report each as applied or Pro-gated, exactly.
10. Export — Footage D again. Export 1080x1920 at the highest fps the
    UI actually offers; report fps found, file path, size, duration.

Rules: single CapCut version target (20.7.0 bridge v9 + companion v2).
No paid-feature unlock attempts. If a function is gated or missing,
report the exact gate/error — do not fake success, do not substitute
a different footage to make a project pass.
Proof: one exported file per project (10 files) or an exact failure
line per project, all reported in LEDGER.md with footage letter,
project number, and verification result.

Order 27 prompts (one per footage, paste as-is):
A (long train station): "CapCut projects 1+2: Import this clip +
Montagem Alquimia audio, set 9:16. Then scrub the timeline playhead
to 0:22 and 0:30 using smooth gestures. Report tvPlayProgress
reached at both points."
B (night drive action): "CapCut projects 3+9: Split this clip on the
strongest motion/beat points, report exact split timestamps. Then add
flash, shake and RGB-split between cuts — report each as applied or
Pro-gated, exactly."
C (train slow motion): "CapCut projects 4+6: Add slow-mo before the
train pass and a speed ramp after, report curve values. Then apply
Glow filter + auto-grade, save before/after frames as proof."
D (vertical night train): "CapCut projects 5+10: Add text 'THE LAST
TRAIN TO NOWHERE' then 'NEXT STOP: YOURS', bold Anton-style with
purple/blue glow — report if font/style is gated. Then export
1080x1920 at the highest fps offered, report fps, path, size."
E (foggy train photo): "CapCut projects 7+8: Use this photo as the
visual with the voice-line audio on top and Montagem Alquimia
underneath at lower volume, report volume levels. Then set the photo
as background and place one moon overlay, scaled, with node proof."

## Order 30 — Ryzentronz January 2027 clinicals update

Update Ryzentronz (aecym-builds/Ryzentronz) for January 2027.
Clinicals only change. Time 9:30-11:30 AM on clinic days below.
Show clinical teacher/Camp by the user's selected batch:
A (1-22), B (23-45), C (46-68), D (69-91).
Keep all other classes, UI, widget, animations exactly as-is.
No class reminder. Compile APK, update release/latest link, report version.

Date | A | B | C | D
2027-01-04 | Jayanthi mam | Nagasree mam | Camp | Camp
2027-01-05 | Veerendra sir | Priyanka mam | Sahithi mam | Suchitra mam
2027-01-07 | Sravya mam | Shamna mam | Suchitra mam | Rahena mam
2027-01-08 | Jayanthi mam | Praveen sir | Priyanka mam | Rahena mam
2027-01-11 | Camp | Camp | Nagasree mam | Jayanthi mam
2027-01-12 | Suchitra mam | Veerendra sir | Priyanka mam | Sahithi mam
2027-01-14 | Rahena mam | Sravya mam | Shamna mam | Suchitra mam
2027-01-15 | Rahena mam | Jayanthi mam | Praveen sir | Priyanka mam
2027-01-18 | Nagasree mam | Jayanthi mam | Camp | Camp
2027-01-19 | Sahithi mam | Suchitra mam | Veerendra sir | Priyanka mam
2027-01-21 | Suchitra mam | Rahena mam | Sravya mam | Shamna mam
2027-01-22 | Priyanka mam | Rahena mam | Jayanthi mam | Praveen sir
2027-01-25 | Camp | Camp | Jayanthi mam | Nagasree mam
2027-01-26 | Priyanka mam | Sahithi mam | Suchitra mam | Veerendra sir
2027-01-28 | Shamna mam | Suchitra mam | Rahena mam | Sravya mam
2027-01-29 | Praveen sir | Priyanka mam | Rahena mam | Jayanthi mam

Verify: Jan 4 batch A shows Jayanthi mam, batch C shows Camp;
Jan 29 batch D shows Jayanthi mam. Screenshot proof.
