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
