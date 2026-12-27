---
title: Player site — Play becomes the Table Companion, without the hand checker
type: decision
date: 2026-12-27
status: canon
thread: rules-and-teaching
---

# 2026-12-27 — Play becomes the Table Companion

Source: Sam, 2026-12-27: "I think the hand check should be removed from the Play section. The
name 'Play' feels a bit misleading, maybe it should be renamed something like Table
Companion/Player Reference and be simplified."

## Decision

- The Play section of the v2 site is renamed **Table Companion** (menu label "Companion").
- Its hand checker is removed.
- It is simplified to a quick reference: Turn, Spells, Score, Set-up. It opens on Turn.

## How it was applied (Claude's choices, open to change)

- The address stays `web-apps/v2/play/`, so existing links keep working; `#check` opens Turn.
- Taken off the page because Learn or Rules already has it: the longer explainers at the foot of
  Turn and Spells, "Why casting stops", the energies list, the goal, and the second copy of the
  key reminders.
- `assets/js/hand-checker.js` stays: the Trials companion and the explainers use it to judge
  spells. The classic Quick Reference Card keeps its own hand checker.

## Canon delta

None. No rule changes; `meta/canon.yml` is untouched.

## Propagation

- [x] `web-apps/v2/play/`, `assets/js/play.js`, `assets/js/ui.js`, `assets/site.css`
- [x] `web-apps/v2/data/strings.en.js`, `data/site.js`, `data/rules.v3.3.js` (link to the checker removed)
- [x] `web-apps/v2/learn/explainers/strings.en.js`, `manifest.webmanifest`, `index.html`
- [x] Root `index.html`
- [x] `web-apps/v2/DESIGN_BRIEF.md`, `web-apps/v2/learn/EXPLAINERS_BRIEF.md`
