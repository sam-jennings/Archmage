---
title: Player site — a dated rules change log
type: decision
date: 2026-12-27
status: canon
thread: rules-and-teaching
---

# 2026-12-27 — A dated rules change log

Source: Sam, 2026-12-27: "Add a change log to the website for how the rules have changed with dates."

## Decision

- The player site has a Rule changes page, `web-apps/v2/changes/`, newest version first.

## How it was applied (Claude's choices, open to change)

- It covers the base rules from v2.8, the oldest rulebook kept, to v3.3. The v2.8 date
  (28 April 2026) is the last-edited date of the archived file; the other dates are when each
  version was written into the rulebook. Expansions and variants under test are left out.
- Linked from the top of Rules and from the footer, not from the main menu.
- `tools/check-rules-data.mjs` fails if a new rules version has no entry (process.md §3a, step 5).

## Canon delta

None. No rule changes; `meta/canon.yml` is untouched.

## Propagation

- [x] `web-apps/v2/`: `changes/`, `data/changes.js`, `data/site.js`, `data/strings.en.js`, `assets/js/pages.js`, `app.js`, `rules-page.js`, `assets/site.css`, `sw.js`, `tools/check-rules-data.mjs`, `DESIGN_BRIEF.md`
- [x] `meta/process.md` §3a
