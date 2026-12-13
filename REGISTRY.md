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
| capcut-ai-bridge | local project ~/projects/capcut-ai-bridge + Morphe patches ~/projects/capcut-morphe-patches | Morphe-patched CapCut 20.4.0, localhost generic bridge 127.0.0.1:39217: ping, screen/buttons read, tap-by-name, tapxy, swipe, type, key, back, wait, launch. Proven on device: editor import, 12 tool taps, screen read. Blocked: text/captions (custom InfoStickerEditorView ignores synthetic input). Registered NEW 2026-12-13 (Order 5 verdict) — no other skill patches APKs or drives CapCut | active |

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
