# Skill Registry

Every installed skill, with the capability fingerprint the
warden checks new candidates against. Seeded 2026-12-12 from the
vid-pipeline inventory audit.

Status key: **active** = installed and usable · **parked** = installed,
not in use · **broken** = installed, known fault · **pending** =
ordered, not yet confirmed installed.

Audited on this device 2026-12-12: 26 folders in `~/.antigem/skills`.
The seed came from the vid-pipeline inventory; rows below were
corrected to this device's verified state where they differed.

## Directors (idea → finished film)

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| odysseus | shihaanhussain (GitHub) | Full production road, 5,021 styles, stage agents; vid-pipeline spine | active |
| cinecode | — | Code-only short film/ad, HTML quick mode or three.js film mode | active |
| motion-film | github.com/tonyprots/motion-film-skill | Voice-led papercraft film, headless Chromium seek(t); Android adaptation applied 2026-12-12 (HANDOFF Order 4): PLAYWRIGHT_BROWSERS_PATH default + MF_CHROMIUM executablePath at $PREFIX/opt/chromium-beta/headless_shell (Chromium 160.0.8195.7); Python venv deps verified importable (numpy/scipy/soundfile/librosa/numba/PIL); smallest render re-proven exit 0 (1920×1080 still) | active |
| make-the-film | github.com/JamesDimachkie/make-the-film | Method only, no code; one-line brief → 10s film | active |
| toonshorts | github.com/sannatkrdev-art/toonshorts-skill | Vertical code-animated Shorts, 17 style kits, idea bank | active |
| brag | — | Website/app → HyperFrames launch video | active |
| pulupulu-motion | — | HTML+GSAP frame-by-frame via own CLI (CLI missing) | broken |

## Editing existing footage

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| video-edit | github.com/YildizDikme/claude-video-edit | Word-accurate cuts, GSAP cards locked to speech; install finished 2026-12-12, test pending; folder present, no verdict order in HANDOFF and no LEDGER entry found in 2026-12-12 audit | pending |
| video-use | github.com/browser-use/video-use | Conversational edit from transcript: cut/grade/subtitles/overlays | active |
| herk-edit-kit | github.com/nateherkai/herk-edit-kit; local copy in ~/workspace/claude-video-editor-skills/herk-edit-kit, not in skills folders | 15 editing sub-skills + rule book; overlaps video-edit/video-use | parked |
| aseem-edit | github.com/aecym-builds/aseem-edit | Editing brain: prompt/script → pattern from 80 reels + 2 trending | active |
| concat | github.com/aecym-builds/Concat | Hands: Concat fork Editor API, 127.0.0.1:7420, toggle only | active |
| capcut-a11y-companion | local project ~/projects/capcut-a11y-companion (Vextor) | AccessibilityService v4 "Vextor" (package com.antigem.a11ybridge, versionName 4.0), loopback 127.0.0.1:39218 token-authenticated plus Doom server 8765 bound to the Tailscale interface only (fail-closed: refuses before listening without tailscale0; /doom_bind rejects non-loopback / non-tailscale addresses). Foreground service (survives background freeze); shared router behind loopback, Doom and the relay. Endpoints: /health (name Vextor, version, accessibility, currentPackage, doom + relay), /tree + /tree_diff (uid = sha1(cls|viewId|text)[:8]-occurrence, bounds separate, diff=1 returns added/changed/removed/seq), /state (package/app, selected node, toggles), /batch (1–10 steps, per-step ok/ms/result, stopOnError), /crop (bounded PNG base64, maxSide ≤1280), /scrub (exact px distance, interpolated points), /tap /tap_node (selector or x/y; expect*/expect/expectGone returns verified true/false; coordinate tap verifies by tree fingerprint; verify failure returns crash snapshot), /swipe (steps interpolation), /pinch, /scroll, /set_text, /wait_node (default 3 s, timeout returns crash snapshot: package + up to 3 hints), /tap_ruler_at_time, /detect_dialog, /back /home /recents, /screenshot, /doom_bind, /doom_token, /phone_secret, /relay (control, last command, pendingResults). Relay persistence: pending results + last command/ai/at stored in SharedPreferences and retried every poll loop. 3-AI Worker relay source in heimdall phone-bridge/ (worker.js, worker-mcp.js Claude MCP/OAuth, CONTRACT.md, DEPLOY.md). Signed (aibridge-new.jks kept in project keystore/), APK apk/a11y-bridge-v4.apk installed. Icon: Vextor green tree canopy + horned silhouette on throne, dark green rounded square, no text | active |

## HTML → video engines

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| hyperframes | github.com/heygen-com/hyperframes | Paused-timeline HTML → frame-exact video; CLI 0.10.37 verified in ~/.npm/_npx cache; render re-proven 2026-12-12 on this device with HYPERFRAMES_BROWSER_PATH=$PREFIX/opt/chromium-beta/headless_shell (hf-render-test test2.mp4, 1920×1080, exit 0) | active |
| hyperframes-cli | (with hyperframes) | init/check/snapshot/render/timeline commands | active |
| hyperframes-registry | (with hyperframes) | ~450 blocks: transitions, captions, charts, grain | active |
| media-use | — | Get/make media: footage, voice, music, LUTs | active |
| figma | — | Figma assets/tokens → HyperFrames; needs token | parked |

## Sound

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| earshot | github.com/Leonxlnx/earshot | 922 synthesized SFX in code, no downloads; installed 2026-12-12 under HANDOFF Order 2 (pip --no-deps + Termux scipy/soxr + soundfile; numba absent, plain-Python fallback verified); entry point $PREFIX/bin/earshot on PATH; smallest test passed (pop/soft 0.27 s, clean, exit 0) | active |
| real-sfx | — | Real-recording SFX mixer; library config empty | broken |
| real-sound | — | Licensed soundtrack process, Freesound/Mixkit, QA | parked |
| openverse-sfx | — | Free CC0 sound search, no key | active |
| sound-studio | own code, ~/projects/sound-studio | Local TTS server port 3900, eSpeak + Sarvam profile; /health ok verified 2026-12-12 | active |

## Design

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| pixxer | github.com/aecym-builds/pixxer | Pinterest pin design, desi design language, ASCII, 1,039 lines; cloned into ~/.antigem/skills/pixxer 2026-12-12 under HANDOFF Order 3 | active |

## Specialists and utilities

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| effects | github.com/Vibha-Ramprakash/claude-video-effects | 56 face-tracked talking-head effects, Python+ffmpeg; venv present, mediapipe NOT installed — runtime blocked (verified 2026-12-12) | pending |
| watch | — | Reference video analysis: frames, pacing, hook microscope | active |
| reanimate | github.com/NiazMorshed2007/reanimate | Clone an animation frame-by-frame, rebuild in code | active |
| codixel | github.com/mankidev/codixel | Pixel-art sprites from reference, rigged + animated | active |
| credit-handoff | github.com/aecym-builds/credit-handoff | HANDOFF.md + LEDGER.md milestone pattern | active |
| i-have-adhd | — | Output shaping: next action first, numbered steps | active |

## Known overlaps (warden watchlist)

- Directing: odysseus / cinecode / motion-film / toonshorts — new
  "AI film maker" skills are variants until proven otherwise.
- Editing footage: video-edit / video-use / herk-edit-kit / concat.
- Sound: earshot / real-sfx / real-sound / openverse-sfx.
- Voice: every director ships its own TTS; new TTS skills must beat
  edge-tts + sound-studio to earn a slot.
