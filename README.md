# heimdall

Heimdall guards the bridge between the skill verifier and the
installer agent. Nothing crosses without a verdict.

Skills arrive from everywhere — reels, posts, repos, recommendations.
Some are the same skill rebranded: a new name, one or two features
different. This repo exists so no duplicate or renamed clone gets
installed twice.

## Roles

- **Skill verifier** — the agent you talk to and trust to judge.
  Extracts the skill and its repo from every candidate, checks it
  against `REGISTRY.md`, and issues a verdict before anything installs.
- **Installer agent** — the agent running where skills live. Pulls
  this repo, reads the install order in `HANDOFF.md`, installs only
  what the order names, and reports the result in `LEDGER.md`.
- **You** — send candidates, break ties, overrule any verdict.

Any AI can hold either role: a chat assistant as verifier, a coding
or terminal agent as installer. The names don't matter; the roles do.

## Verdicts

Every candidate skill gets exactly one:

- **NEW** — nothing installed does this. Install order issued.
- **DUPE** — same repo, same author, or same capability set under a
  different name. Not installed. The registry entry it duplicates is named.
- **VARIANT** — same core, one or two features differ. The verifier
  compares, keeps the stronger one, and records the difference in the
  ledger. A variant replaces the incumbent only if it is plainly better.

## Verifier rules

1. Nothing installs without a verdict in `HANDOFF.md`.
2. Dupe checks run on repo URL, author, and capability fingerprint —
   never on the name alone. Renames are the whole problem.
3. Free means free: a skill needing a paid plan, paid key, or top-up
   is flagged before install, not after.
4. Device fit is checked before install: OS, runtime versions,
   browser needs, download size.
5. Every verdict and install result is written to `LEDGER.md`.
   The registry is updated in the same commit as a successful install.

## Files

- `REGISTRY.md` — every installed skill: name, repo, category,
  capability fingerprint, status.
- `HANDOFF.md` — current install orders from verifier to installer.
- `LEDGER.md` — verdict and install history, newest first.

## Set up your own

Anyone running two agents — one that judges, one that installs — can
fork this pattern:

1. **Fork this repo** (or copy the four files into a new one).
2. **Clear `REGISTRY.md`** and seed it with your own installed skills:
   name, repo link, category, one-line capability fingerprint, status.
   An audit of your skills folder is the fastest seed.
3. **Assign the roles.** Your judging agent is the skill verifier: it
   reads the registry and writes verdicts + install orders in
   `HANDOFF.md`. Your installing agent pulls the repo, installs only
   what the order names, and reports results in `LEDGER.md`.
4. **Give both agents the verifier rules** above as standing
   instructions. The rules are the product; the files are just paper.
5. **Feed it candidates.** Every new skill either agent finds gets a
   verdict — NEW, DUPE, or VARIANT — before it installs. Update the
   registry in the same commit as each successful install.

No server, no database, no API keys. Git history is the audit trail.

### Standing instructions to copy

Give your verifier agent this, once:

> You are the skill verifier for my registry at [your repo link]. Before
> any new skill, plugin, or tool gets installed anywhere, check it
> against REGISTRY.md by repo URL, author, and capability — never by
> name alone. Verdict: NEW, DUPE, or VARIANT. Write install orders
> in HANDOFF.md, log every verdict in LEDGER.md, and update the
> registry when an install succeeds. Nothing installs without your
> verdict.

Give your installer agent this one:

> [your repo link] is the law. Pull it before installing anything. Install
> only what HANDOFF.md orders, report results in LEDGER.md, and
> update REGISTRY.md in the same commit. No order, no install.

## Questions everyone asks

**My agents aren't called verifier/installer. Does it still work?**
Yes. The roles are the product, not the names. Any AI you trust to
judge is the verifier; any agent where skills live is the installer.

**I already have skills installed. How does the verifier know them?**
It doesn't — until the audit. Make the first order in `HANDOFF.md`
an audit order: the installer lists every skill in its folders
(name, repo, what it does), writes them into `REGISTRY.md`, and
pushes. The verifier pulls and reads. No verdicts before the audit
lands; a verifier guessing from an empty registry is worse than none.

**I don't have a handoff system.**
You do now. `HANDOFF.md` and `LEDGER.md` ship with this repo, and
the standing instructions above teach both agents to use them.

**What if an agent can't access GitHub?**
Both agents having repo access is the smooth path. Without it, you
relay the files by hand — paste orders to the installer, paste
results back. Slower, same rules.

**What if something installs outside the bus?**
Registry drift. Re-run the audit order; the diff between the
installer's folders and `REGISTRY.md` is what slipped through.
