---
title: Dead and replaced pages taken off the site
type: decision
date: 2026-12-27
status: canon
---

# 2026-12-27 — Dead and replaced pages taken off the site

Source: Sam, 2026-12-27: "Can we archive any dead links or things that are no longer necessary?"

## Decision

The links below are removed from the site's pages. No file is deleted, and each still opens at its
own address (under `https://sam-jennings.github.io/Archmage/`, or in the repository).

| Taken off | File | Why |
|---|---|---|
| Classic Online Rules | `web-apps/archmage-reference.html` | Replaced by Rules |
| Classic Quick Reference Card | `web-apps/player-reference/player-reference.html` | Replaced by the Table Companion |
| Classic Trials companion | `web-apps/trials-multiplayer.html` | Replaced by the new Trials companion |
| Online Rules v2.8 | `meta/experiments/echo-option-2/baseline/web-apps/archmage-reference.html` | Outdated, holds dead links |
| Quick Reference Card v2.8 | `meta/experiments/echo-option-2/baseline/web-apps/player-reference.html` | Outdated, holds dead links |
| Complete Rulebook v2.8 | `meta/experiments/echo-option-2/baseline/rulebook/` | Outdated |
| Scoring System Reference v2.8 | `meta/experiments/echo-option-2/baseline/rulebook/` | Outdated |
| Playtable layout sandbox | `card-design/incoming/playtable_sandbox (layout).html` | Its files are missing, so it opens almost empty |
| Idea refinery review | `tools/aa-idea-refinery-eval-review.html` | A finished one-off review |

## How it was applied (Claude's choices, open to change)

- The three classic pages carry a notice linking to their replacement, for anyone with an old link.
- The Rules page's link to the older Trials text now opens the rulebook's own Trials rules.
- Kept: the French six-player session files, because that test is still a P1 in `meta/QUEUE.md`.
- Kept: the Spellbook Optimizer. Since updated, see `2026-12-27-spellbook-optimizer.md`.

## Canon delta

None.

## Propagation

- [x] `web-apps/v2/data/library.js`, `data/site.js`, `data/strings.en.js`, `assets/js/rules-page.js`, `sw.js`, `DESIGN_BRIEF.md`
- [x] Root `index.html` (`#archive` now opens the Studio)
- [x] Notices on the three classic pages

## Later: files removed (2027-01-02)

In the repo tidy of 2027-01-02 some of the files above were deleted, so their old addresses no
longer open (git history keeps them): the v2.8 copies under `meta/experiments/echo-option-2/`
(the experiment concluded when the Echo deck became canon on 2026-11-13), the playtable layout
sandbox, and the idea refinery review. The three classic pages are still there, with their notices.
