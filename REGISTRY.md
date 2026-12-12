# Skill Registry

Every skill installed in AntiGem, with the capability fingerprint the
warden checks new candidates against. Seeded 2026-12-12 from the
vid-pipeline inventory audit.

Status key: **active** = installed and usable · **parked** = installed,
not in use · **broken** = installed, known fault · **pending** =
ordered, not yet confirmed installed.

## Directors (idea → finished film)

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| odysseus | shihaanhussain (GitHub) | Full production road, 5,021 styles, stage agents; vid-pipeline spine | active |
| cinecode | — | Code-only short film/ad, HTML quick mode or three.js film mode | active |
| motion-film | github.com/tonyprots/motion-film-skill | Voice-led papercraft film, headless Chromium seek(t); renders proven 2026-12-12 | active |
| make-the-film | github.com/JamesDimachkie/make-the-film | Method only, no code; one-line brief → 10s film | active |
| toonshorts | github.com/sannatkrdev-art/toonshorts-skill | Vertical code-animated Shorts, 17 style kits, idea bank | active |
| brag | — | Website/app → HyperFrames launch video | active |
| pulupulu-motion | — | HTML+GSAP frame-by-frame via own CLI (CLI missing) | broken |

## Editing existing footage

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| video-edit | github.com/YildizDikme/claude-video-edit | Word-accurate cuts, GSAP cards locked to speech; install finished 2026-12-12, test pending | pending |
| video-use | github.com/browser-use/video-use | Conversational edit from transcript: cut/grade/subtitles/overlays | active |
| herk-edit-kit | github.com/nateherkai/herk-edit-kit | 15 editing sub-skills + rule book; overlaps video-edit/video-use | parked |
| aseem-edit | github.com/aecym-builds/aseem-edit | Editing brain: prompt/script → pattern from 80 reels + 2 trending | active |
| concat | github.com/aecym-builds/Concat | Hands: Concat fork Editor API, 127.0.0.1:7420, toggle only | active |

## HTML → video engines

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| hyperframes | github.com/heygen-com/hyperframes | Paused-timeline HTML → frame-exact video; CLI 0.10.37, render proven 2026-12-12 | active |
| hyperframes-cli | (with hyperframes) | init/check/snapshot/render/timeline commands | active |
| hyperframes-registry | (with hyperframes) | ~450 blocks: transitions, captions, charts, grain | active |
| media-use | — | Get/make media: footage, voice, music, LUTs | active |
| figma | — | Figma assets/tokens → HyperFrames; needs token | parked |

## Sound

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| earshot | github.com/Leonxlnx/earshot | 922 synthesized SFX in code, no downloads; PATH fix ordered 2026-12-12 | broken |
| real-sfx | — | Real-recording SFX mixer; library config empty | broken |
| real-sound | — | Licensed soundtrack process, Freesound/Mixkit, QA | parked |
| openverse-sfx | — | Free CC0 sound search, no key | active |
| sound-studio | own code, ~/projects/sound-studio | Local TTS server port 3900, eSpeak + Sarvam profile | broken |

## Design

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| pixxer | github.com/aecym-builds/pixxer | Pinterest pin design, desi design language, ASCII, 1,039 lines | active |

## Specialists and utilities

| Skill | Repo / source | Fingerprint | Status |
|---|---|---|---|
| effects | github.com/Vibha-Ramprakash/claude-video-effects | 56 face-tracked talking-head effects, Python+ffmpeg | pending |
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
