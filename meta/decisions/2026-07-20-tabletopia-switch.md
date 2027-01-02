---
title: Online playtest platform switch — Screentop.gg → Tabletopia
type: decision
date: 2026-07-20
status: superseded
---

> **SUPERSEDED 2027-01-02.** Sam dropped Tabletopia: it was never finished and has been
> replaced by the project's own online card table (`web-apps/v2/table/`, decision
> `2026-12-27-shared-card-table.md`). The asset pack `card-design/export-tabletopia/` was
> deleted from the repo the same day (it stays in git history). Nothing on tabletopia.com
> was touched.

# 2026-07-20 — Switch online playtest platform to Tabletopia

Source: session 2026-07-20. Sam asked to set the game up on Tabletopia and,
when reminded the Screentop table (`@samjennings/Arcane-Drought`, built
2026-07-20) was already fully assembled, confirmed **"Switch to Tabletopia"**
(replace Screentop as the online playtest platform). Rationale not stated in
session; recorded as Sam's call.

## Decision

- **Platform: Tabletopia** replaces Screentop.gg as the venue for the v3.1
  confirm/kill playtest and subsequent online sessions. This supersedes the
  *platform* choice in `2026-07-19-screentop-online-playtest.md`; that
  decision's other content (screen-only export target, F14 print hold NOT
  weakened, 2–4p / 62-card scope, board stopgap patch) carries forward
  unchanged.
- **Known tradeoffs, accepted** (the 2026-07-19 file rejected Tabletopia for
  these): free Basic plan = 1 game, 2 setups, 200 MB storage; publishing to
  the public catalog goes through a moderation queue (private room links do
  not); iteration is slower than Screentop's editor.
- **Assets: derived from the existing export pack**, not regenerated.
  Tabletopia needs individual card files (no spritesheets) — the pack's
  `cards/` PNGs (600×852 = 60×85 mm at Tabletopia's 10 px/mm) are used
  directly, converted to JPEG to stay under the ~20 MB recommended setup
  size. Board PNG (2481×1754, v3.1-patched) set to 420×297 mm via scaling.
  Same renderer provenance as the Screentop pack; F14 untouched.
- **The Screentop table is left in place** (not deleted) as a fallback until
  the Tabletopia table has run at least one clean session.

## Canon delta

None — no vocabulary, version, or structural rule changes.

## Propagation

- [x] `card-design/export-tabletopia/` created: cards-jpg/ (62+back, JPEG q88,
  3.5 MB total), board, token, README (+ build guide after the build)
- [x] `meta/manifest.yml`: no change needed — manifest enumerates top-level
  folders only and `card-design/` is already declared
- [x] `2026-07-19-screentop-online-playtest.md`: status → superseded, pointer
  added
- [x] `meta/QUEUE.md`: P1 confirm/kill item retargeted Screentop → Tabletopia
- [x] `meta/threads/capacity-economy.md`: campsite update (platform switch,
  table state)

## On hold (2026-11-13)

Sam put Tabletopia **on hold** — not sure he will continue with it. The
switch's propagation edits above are done; the one remaining step, the manual
scene assembly + save (~10 min per
`card-design/export-tabletopia/TABLETOPIA_BUILD_GUIDE.md`, then verify via the
setup's Objects Usage tab: every card ×1, counter ×20), moved to the QUEUE
**Deferred** section. Nothing on Tabletopia was deleted (workshop game
`azcps`, objects and setup shell remain). The Screentop table stays live, so
the v3.1 confirm/kill venue is open again. If Sam drops Tabletopia for good,
set this decision `superseded` with a pointer to whatever replaces it.
