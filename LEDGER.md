# Ledger — verdicts and installs

Newest first. Every warden verdict and every install result lands here.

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
