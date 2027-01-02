---
title: Working-System Process
type: process
updated: 2027-01-02
---

# How this project runs

This is the single source of process truth. The `aa-system` skill package and the Kiro
steering/hooks point here and add nothing of their own. If a rule changes, it changes
here and nowhere else.

## Who works here, and where

Sam works on this repository with two agents: **Claude**, which works from GitHub, and
**Kiro**, which works in Sam's local folder (a OneDrive folder on Sam's PC). Both follow
this file. The repository is public (GitHub `sam-jennings/Archmage`), and pushing to `main`
publishes the site at once (GitHub Pages).

- **GitHub `main` is the source of truth.** At the start of every session, fetch and
  fast-forward the local `main` from `origin/main` before reading or editing anything.
- **Each change goes on its own branch, cut from fresh `origin/main`, and reaches `main`
  through a pull request** that Sam reviews and merges. Nothing unfinished is pushed to
  `main`.
- **No uncommitted edits are left in the OneDrive folder.** Commit to the branch and push
  it before the session ends.
- **Nothing private in the repository:** no real names other than Sam's (other players are
  "Player 2" and so on), no card-table codes, no testers' logs or the inbox key
  (`meta/decisions/2026-12-27-shared-card-table.md`).
- OneDrive can leave a stale `.git/*.lock` or `packed-refs.new`. If no git process is running,
  delete the stale file and retry.

Contract: **every capture rule below has a matching detection rule in
`meta/checks/check.mjs`.** Sam never hand-edits anything in `meta/` — the agent
maintains it as a side-effect of doing the actual work. A missed side-effect write is
expected occasionally; the checker surfaces it at the start of the next session.

## 0 — Session start

0. Fetch and fast-forward `main` from `origin/main` (see "Who works here, and where").
1. Run `node meta/checks/check.mjs` from the project root. Its output IS the session
   brief: threads table, P1s, open decision propagation, drift flags. Orientation is
   computed, never stored — do not look for a dashboard file.
2. Read the thread file for whatever Sam wants to work on. Read `PROJECT.md` and
   `meta/canon.yml` if unfamiliar with the project.
3. Mention checker flags relevant to today's work in one or two lines. Fix trivial
   ones (< 2 min) immediately; add the rest to QUEUE. Never lecture about flags.

## 1 — Threads (`meta/threads/`)

One file per **multi-session line of work** (single tasks stay in QUEUE only). Each
carries its own goal, hypothesis, and `next` — there is no global "current focus".

- **Campsite rule:** before the session ends or the conversation switches thread,
  update the thread file: where this stands, the single `next` action, context needed
  to resume. Update `updated:` every time.
- Parking is explicit: set `status: parked` and fill "Context needed to resume".
- Statuses: `active | parked | done`. Detection: active threads untouched 21+ days,
  or missing `next`, get flagged.

## 2 — QUEUE (`meta/QUEUE.md`)

The only to-do list. Tasks and decisions-to-make live together, tagged
`[P1]`–`[P3]`, `[area]`, and `[decide]` for open decisions. A **Deferred** section
holds not-doing-yet items *with their reasons* (fuel for advisory reminders, §6).

**Routing rule: capture where it happened, mirror to where it's retrieved.** Any
actionable item discovered anywhere (playtest, conversation, code work) is written
where it surfaced as `ACTION: ...` and copied to QUEUE **in the same turn**, at which
point the source line becomes `ACTION(queued): ...`. Detection: the checker greps
`playtests/`, `_review/`, and `meta/threads/` for unqueued `ACTION:` markers.

"What should I work on?" = read QUEUE + threads table, present options with
tradeoffs. Sam picks.

## 3 — Decisions (`meta/decisions/`)

The moment a decision is made in conversation — including in passing — write
`meta/decisions/YYYY-MM-DD-<slug>.md` **in the same turn**, not at session end. If
Sam describes a change ambiguously, ask once: "Decision, or still exploring?"

Each file: change, why, `status: experiment | canon | superseded | reverted`, a
**canon delta** applied to `meta/canon.yml` in the same turn (terms
retired/introduced, versions, structural facts), and a **Propagation** section — the
concrete files that must change, as `- [ ]` checkboxes. Tick boxes only when the
edit is actually made. Detection: open checkboxes on any `canon` or `experiment`
decision are flagged every session until ticked (a settled or under-test change with
unmade edits is drift; `proposed`/`reverted`/`superseded` are exempt);
retired terms in `canon.yml` are grepped across content folders.

## 3a — Version control for canon files (mandatory, no exceptions)

Git history alone is **not** enough for canon files: every old version also gets a
readable copy. Any edit that changes the
substance of a canon-bearing file (rulebook, scoring reference, or any file carrying
a `version:` front-matter field) must, **in the same turn as the edit**:

1. Copy the pre-edit file byte-exact into `_archive/<basename>-v<old-version>-<YYYY-MM-DD>/`
   before overwriting it.
2. Add an index line for that archive to `_archive/README.md`.
   (`_archive/` is gitignored and exists only in Sam's local folder. A session working
   from GitHub can't make the copy; it names the commit that holds the old text in the
   decision instead, as `2026-12-27-trials-open-power.md` did.)
3. Bump the `version:` front-matter field on the edited file, and update
   `meta/canon.yml`'s corresponding version field (e.g. `rulebook_version`) to match.
4. Record the bump as a decision (§3) if it isn't already covered by one, noting old
   version, new version, and why (patch vs. major).
5. Add the version, its date and its changes to the player change log,
   `web-apps/v2/data/changes.js`. `check-rules-data.mjs` fails until this is done.

This applies even to small edits — no "too minor to bother" exception. Detection:
`check.mjs` compares each file listed in `canon.yml`'s `versioned_files` against its
own front-matter `version:` and flags any mismatch with `rulebook_version` (this is
exactly the failure mode from `2026-07-06-rulebook-version-bump.md`: content moved on
while the label and archive didn't).

## 4 — Experiments (`meta/experiments/`)

Anything provisional with a real chance of reverting gets, **before** artifacts are
touched: `meta/experiments/<slug>/RECORD.md` (what's tested, confirm/kill criteria,
exact files to be touched) and `baseline/` — copies of each touched file as it was.
Content files changed under an experiment get `status: under-test` in front-matter.

**Revert = copy baseline back, set the decision to `reverted`, note why.** The baseline
copy is the revert path; git history is a second copy, not a replacement. When an
experiment is confirmed, set the decision to `canon`, delete the experiment folder,
remove `under-test` markers.

## 5 — Structure (`meta/manifest.yml`)

The manifest declares the layout and placement rules; no prose file describes the
tree anymore. When creating, moving, or deleting files/folders, update the manifest
**in the same action**. Detection: the checker diffs the actual tree against it.
When a source-of-truth exists for something (rules, glossary, scoring, visual
system), edit that file — never create a parallel copy.

## 6 — Advisory posture, not gates

- **Never refuse or sequence-block work Sam wants to do.** If a request conflicts
  with stage, priorities, or anti-drift discipline, give a one- or two-sentence
  heads-up naming the tradeoff and the competing P1 — then proceed on his call.
- Maximum one reminder per issue per session. No re-litigating his choice.
- Course stage-gates and anti-drift rules (`course-knowledge/Game Design Execution
  System.md`) are reference material for *reminder text*, never gates.
- Use the Deferred section's recorded reasons to make reminders informative.

## 7 — Playtests (`playtests/`)

One file per session, named `YYYY-MM-DD-session-NN.md`, with `goal:` and `verdict:`
in front-matter (the front-matter IS the index). `results.md` is the one generated page: a
row for every logged game. `node tools/game-write-up/write-up.mjs CODE [GAME]` adds the row
and writes the factual part of the note for a game on the online card table (Sam's own games
only, never testers').
When logging a session: findings go in the file, every actionable item follows the
§2 routing rule, clear decision outcomes follow §3, and the relevant thread file
gets a campsite update. Offer to log a session whenever Sam mentions having played,
even without notes.

## 8 — Tool adapters (change here, point there)

- **Skill packages:** `skills/aa-system.skill` (first written for Cowork) — trigger
  description plus "read this file, run the checker, follow the matching section".
  Domain skills (board-game designer, playtest organiser, game-log review) stay, but
  their side-effect duties are §1–§5 here. The rulebook manager and card designer were
  retired on 2027-01-01.
- **Claude (from GitHub):** follows this file too. The repository has no Claude-specific
  pointer file; if one is added, it points here like the others.
- **Kiro:** `.kiro/steering/working-system.md` (same pointer),
  `.kiro/hooks/` (checker on demand and after rulebook edits). The domain skills are
  installed as personal Kiro Crew skills from the packages in `skills/`; change the
  package first, then the installed copy.
- No adapter may restate rules. If an adapter grows logic, that is drift —
  move it here.
