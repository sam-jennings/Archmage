---
title: One homepage — the player home replaces the front-page site map
type: decision
date: 2026-12-27
status: canon
---

# 2026-12-27 — One homepage

Source: Sam, 2026-12-27, asked what the difference was between the front page, the player home and
the Studio, and chose "Merge into one homepage" over keeping all three with clearer labels.

## Decision

- `web-apps/v2/index.html` is the only homepage. The repo-root `index.html` forwards to it; links to
  sections of the old front page forward to the nearest page.
- The homepage gains Play online (the shared card table), Expansions and Ascension Trials.
- Expansions gets its own player page (`web-apps/v2/expansions/`) and a place in the site menu.
- Design files move into the Studio, which stays a quiet footer link.
- Amends `2026-11-13-public-site-hub-includes-designer-pages`: designer material is still published
  on purpose, but the place that lists it is now the Studio, not the front page.

## How it was applied (Claude's choices, open to change)

- Every link from the old front page is kept, in `web-apps/v2/data/library.js` or on the homepage.
- On phones the site menu has its own row, because four items do not fit beside the title.
- The rules checker ignores link addresses in `data/library.js`, since one design file's address
  contains a retired term. Its visible titles and text are still checked.

## Canon delta

None. No rule changes; `meta/canon.yml` is untouched.

## Propagation

- [x] Root `index.html`
- [x] `web-apps/v2/`: `expansions/`, `studio/index.html`, `data/library.js`, `data/site.js`, `data/strings.en.js`, `assets/js/pages.js`, `assets/site.css`, `sw.js`, `tools/check-rules-data.mjs`
- [x] `web-apps/v2/DESIGN_BRIEF.md`
- [x] `.kiro/steering/product.md`, `structure.md`, `tech.md`
