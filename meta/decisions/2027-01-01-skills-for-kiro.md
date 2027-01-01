---
title: Two old skills retired, three converted for Kiro Crew
type: decision
date: 2027-01-01
status: canon
---

# 2027-01-01 — Two old skills retired, three converted for Kiro Crew

Source: Sam, 2027-01-01, after a check of when each skill was last used and what was out of date: "Retire and convert as recommended".

| Skill | Outcome | Why |
|---|---|---|
| archmage-rulebook-manager | Retired | Old scoring, player count and names. `meta/process.md` §3 and §3a do its job |
| archmage-card-designer | Retired | Described a card file that is gone. `card-design/README.md` and `card-design/VISUAL_SYSTEM.md` do its job |
| playtest-organiser | Updated, converted | For loose notes and feedback; it pointed to missing files |
| board-game-designer | Updated, converted | For the course, stage checks and pitching; it pointed to missing files |
| review-game-log | Added, converted | For logs from the online card table |
| aa-system | Unchanged | Kiro already has the same pointer in `.kiro/steering/` |

The converted skills are personal Kiro Crew skills (`~/.kiro/crew/skills/`), because Kiro Crew doesn't load a project's own skills on Windows yet.

The replay tools for review-game-log moved into the repository as `simulation/look-ahead/`, with one script, `review.mjs`, that runs on Windows too. Table codes, names and saved games stay out.

## Canon delta

None. No rule, name or version changes.

## Propagation

- [x] `skills/`: two packages deleted (still in git history), two rebuilt, `review-game-log.skill` added
- [x] `meta/process.md` §8
- [x] `meta/manifest.yml`
- [x] `card-design/RESTRUCTURE-PLAN.md`: the open item to update the card designer
